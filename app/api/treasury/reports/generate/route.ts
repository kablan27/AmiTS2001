
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { canViewFinancialReports } from '@/lib/permissions';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const userRole = session.user.role as any;
    const canView = canViewFinancialReports(userRole) || session.user.isSystemAdmin;

    if (!canView) {
      return NextResponse.json(
        { error: 'Permissions insuffisantes' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { type, period } = body;

    if (!type || !period) {
      return NextResponse.json(
        { error: 'Type et période requis' },
        { status: 400 }
      );
    }

    // Calculer les dates de début et fin selon le type et la période
    let startDate: Date;
    let endDate: Date;
    let title: string;

    if (type === 'MONTHLY') {
      // Format: 2024-11
      const [year, month] = period.split('-');
      startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      title = `Rapport Mensuel - ${new Date(startDate).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
    } else if (type === 'QUARTERLY') {
      // Format: 2024-Q3
      const [year, quarter] = period.split('-Q');
      const monthStart = (parseInt(quarter) - 1) * 3;
      startDate = new Date(parseInt(year), monthStart, 1);
      endDate = new Date(parseInt(year), monthStart + 3, 0, 23, 59, 59);
      title = `Rapport Trimestriel Q${quarter} ${year}`;
    } else if (type === 'ANNUAL') {
      // Format: 2024
      const year = parseInt(period);
      startDate = new Date(year, 0, 1);
      endDate = new Date(year, 11, 31, 23, 59, 59);
      title = `Rapport Annuel ${year}`;
    } else {
      return NextResponse.json(
        { error: 'Type de rapport non supporté' },
        { status: 400 }
      );
    }

    // Récupérer les transactions pour la période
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
          }
        }
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    // Calculer les statistiques
    const incomeTypes = ['ADHESION_COTISATION', 'QUARTERLY_COTISATION', 'EXCEPTIONAL_COTISATION', 'DONATION'];
    const expenseTypes = ['EXPENSE', 'FINANCIAL_AID'];

    const income = transactions
      .filter(t => incomeTypes.includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => expenseTypes.includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    // Analyser les transactions par type
    const typeBreakdown = transactions.reduce((acc: any, transaction) => {
      const type = transaction.type;
      if (!acc[type]) {
        acc[type] = {
          amount: 0,
          count: 0,
          isIncome: incomeTypes.includes(type)
        };
      }
      
      acc[type].amount += transaction.amount;
      acc[type].count++;
      
      return acc;
    }, {});

    // Créer le rapport dans la base de données
    const report = await prisma.report.create({
      data: {
        title,
        type,
        period,
        status: 'PUBLISHED',
        data: {
          summary: {
            income,
            expenses,
            balance,
            transactions: transactions.length,
            period: {
              start: startDate.toISOString(),
              end: endDate.toISOString()
            }
          },
          transactions: transactions.map(t => ({
            id: t.id,
            date: t.transactionDate.toISOString(),
            type: t.type,
            amount: t.amount,
            description: t.description,
            reference: t.reference,
            status: t.status,
            memberName: t.user ? `${t.user.firstName} ${t.user.lastName}` : null,
            paymentMethod: t.paymentMethod
          })),
          typeBreakdown
        },
        generatedById: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      report: {
        id: report.id,
        title: report.title,
        type: report.type,
        period: report.period,
        status: report.status,
        summary: {
          income,
          expenses,
          balance,
          transactions: transactions.length
        },
        generatedBy: session.user.firstName && session.user.lastName 
          ? `${session.user.firstName} ${session.user.lastName}`
          : session.user.name || 'Utilisateur',
        generatedDate: report.createdAt.toISOString()
      }
    });

  } catch (error) {
    console.error('Erreur lors de la génération du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la génération du rapport' },
      { status: 500 }
    );
  }
}
