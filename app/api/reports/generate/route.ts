
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 401 }
      );
    }

    const { type, period } = await request.json();

    if (!type || !period) {
      return NextResponse.json(
        { error: 'Type et période requis' },
        { status: 400 }
      );
    }

    // Calculer les dates selon la période
    const dateRanges = calculateDateRange(period);
    
    // Générer le rapport selon le type
    let reportData;
    let reportTitle = '';
    
    switch (type) {
      case 'financial-monthly':
        reportData = await generateFinancialReport(dateRanges, 'MONTHLY');
        reportTitle = `Rapport Financier Mensuel - ${formatPeriod(dateRanges, 'MONTHLY')}`;
        break;
      case 'financial-quarterly':
        reportData = await generateFinancialReport(dateRanges, 'QUARTERLY');
        reportTitle = `Rapport Financier Trimestriel - ${formatPeriod(dateRanges, 'QUARTERLY')}`;
        break;
      case 'financial-annual':
        reportData = await generateFinancialReport(dateRanges, 'ANNUAL');
        reportTitle = `Rapport Financier Annuel - ${formatPeriod(dateRanges, 'ANNUAL')}`;
        break;
      case 'membership':
        reportData = await generateMembershipReport(dateRanges);
        reportTitle = `Rapport des Membres - ${formatPeriod(dateRanges, 'MEMBERSHIP')}`;
        break;
      case 'activities':
        reportData = await generateActivitiesReport(dateRanges);
        reportTitle = `Rapport d'Activités - ${formatPeriod(dateRanges, 'ACTIVITIES')}`;
        break;
      default:
        return NextResponse.json(
          { error: 'Type de rapport non supporté' },
          { status: 400 }
        );
    }

    const newReport = {
      id: Date.now(), // Générer un ID unique temporaire
      title: reportTitle,
      type: type.toUpperCase().replace('-', '_'),
      period: formatPeriod(dateRanges, type),
      status: 'PUBLISHED',
      summary: reportData.summary,
      generatedBy: session.user.name || 'Admin Système',
      generatedDate: new Date().toISOString(),
      description: `Rapport généré automatiquement pour la période ${formatPeriod(dateRanges, type)}`
    };

    return NextResponse.json(newReport);

  } catch (error) {
    console.error('Erreur lors de la génération du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

function calculateDateRange(period: string) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;

  switch (period) {
    case 'current-month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      break;
    case 'last-month':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0);
      break;
    case 'current-quarter':
      const currentQuarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), currentQuarter * 3, 1);
      endDate = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0);
      break;
    case 'last-quarter':
      const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
      const lastQuarterYear = lastQuarter < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const adjustedLastQuarter = lastQuarter < 0 ? 3 : lastQuarter;
      startDate = new Date(lastQuarterYear, adjustedLastQuarter * 3, 1);
      endDate = new Date(lastQuarterYear, (adjustedLastQuarter + 1) * 3, 0);
      break;
    case 'current-year':
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      break;
    case 'last-year':
      startDate = new Date(now.getFullYear() - 1, 0, 1);
      endDate = new Date(now.getFullYear() - 1, 11, 31);
      break;
    default:
      // Par défaut, mois actuel
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }

  return { startDate, endDate };
}

function formatPeriod(dateRanges: { startDate: Date; endDate: Date }, type: string) {
  const { startDate, endDate } = dateRanges;
  
  if (type.includes('monthly') || type === 'MONTHLY') {
    return `${startDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
  } else if (type.includes('quarterly') || type === 'QUARTERLY') {
    const quarter = Math.floor(startDate.getMonth() / 3) + 1;
    return `Q${quarter} ${startDate.getFullYear()}`;
  } else if (type.includes('annual') || type === 'ANNUAL') {
    return startDate.getFullYear().toString();
  } else {
    return `${startDate.toLocaleDateString('fr-FR')} - ${endDate.toLocaleDateString('fr-FR')}`;
  }
}

async function generateFinancialReport(dateRanges: { startDate: Date; endDate: Date }, reportType: string) {
  const { startDate, endDate } = dateRanges;

  try {
    // Récupérer les transactions dans la période
    const transactions = await prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Calculer les revenus (cotisations et dons)
    const totalRevenue = transactions
      .filter((t: any) => ['ADHESION_COTISATION', 'QUARTERLY_COTISATION', 'EXCEPTIONAL_COTISATION', 'DONATION'].includes(t.type))
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    // Calculer les dépenses
    const totalExpenses = transactions
      .filter((t: any) => ['EXPENSE', 'FINANCIAL_AID'].includes(t.type))
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    const netIncome = totalRevenue - totalExpenses;

    return {
      summary: {
        totalRevenue,
        totalExpenses,
        netIncome,
        transactionCount: transactions.length,
      },
      transactions,
    };
  } catch (error) {
    console.error('Erreur lors de la génération du rapport financier:', error);
    // Retourner des données par défaut en cas d'erreur
    return {
      summary: {
        totalRevenue: 0,
        totalExpenses: 0,
        netIncome: 0,
        transactionCount: 0,
      },
      transactions: [],
    };
  }
}

async function generateMembershipReport(dateRanges: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = dateRanges;

  try {
    // Récupérer tous les membres
    const totalMembers = await prisma.user.count({
      where: {
        role: {
          not: 'SYSTEM_ADMIN',
        },
      },
    });

    const activeMembers = await prisma.user.count({
      where: {
        role: {
          not: 'SYSTEM_ADMIN',
        },
        isValidMember: true,
      },
    });

    // Nouveaux membres dans la période
    const newMembers = await prisma.user.count({
      where: {
        role: {
          not: 'SYSTEM_ADMIN',
        },
        joinDate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const pendingValidations = await prisma.user.count({
      where: {
        role: {
          not: 'SYSTEM_ADMIN',
        },
        isValidMember: false,
      },
    });

    return {
      summary: {
        totalMembers,
        activeMembers,
        newMembers,
        pendingValidations,
      },
    };
  } catch (error) {
    console.error('Erreur lors de la génération du rapport des membres:', error);
    return {
      summary: {
        totalMembers: 0,
        activeMembers: 0,
        newMembers: 0,
        pendingValidations: 0,
      },
    };
  }
}

async function generateActivitiesReport(dateRanges: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = dateRanges;

  try {
    // Récupérer les événements dans la période
    const events = await prisma.event.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Calculer les participants (simulation)
    const totalParticipants = events.reduce((sum, event) => sum + (event.maxParticipants || 0), 0);

    // Récupérer les documents publiés
    const documentsCount = await prisma.document.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Récupérer les aides distribuées
    const aidsCount = await prisma.aid.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    return {
      summary: {
        eventsOrganized: events.length,
        totalParticipants,
        documentsPublished: documentsCount,
        aidsDistributed: aidsCount,
      },
      events,
    };
  } catch (error) {
    console.error('Erreur lors de la génération du rapport d\'activités:', error);
    return {
      summary: {
        eventsOrganized: 0,
        totalParticipants: 0,
        documentsPublished: 0,
        aidsDistributed: 0,
      },
      events: [],
    };
  }
}
