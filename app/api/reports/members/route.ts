
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (!session.user?.isSystemAdmin && !session.user?.isValidMember)) {
      return NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get('type');
    const period = searchParams.get('period') || '12'; // Défaut 12 mois

    if (!reportType) {
      return NextResponse.json(
        { error: 'Type de rapport requis' },
        { status: 400 }
      );
    }

    // Calculer la date de début selon la période
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(period));

    let reportData;
    let reportTitle = '';
    
    switch (reportType) {
      case 'active-members':
        reportData = await generateActiveMembersReport();
        reportTitle = 'Rapport des Membres Actifs';
        break;
      case 'inactive-members':
        reportData = await generateInactiveMembersReport();
        reportTitle = 'Rapport des Membres Inactifs';
        break;
      case 'up-to-date-cotisations':
        reportData = await generateUpToDateCotisationsReport();
        reportTitle = 'Membres à Jour de leurs Cotisations';
        break;
      case 'overdue-cotisations':
        reportData = await generateOverdueCotisationsReport();
        reportTitle = 'Membres en Retard de Cotisations';
        break;
      case 'new-members':
        reportData = await generateNewMembersReport(startDate);
        reportTitle = `Nouveaux Adhérents (${period} derniers mois)`;
        break;
      case 'members-with-aids':
        reportData = await generateMembersWithAidsReport(startDate);
        reportTitle = `Membres ayant Bénéficié de Prestations (${period} derniers mois)`;
        break;
      case 'members-without-aids':
        reportData = await generateMembersWithoutAidsReport();
        reportTitle = 'Membres sans Prestations';
        break;
      default:
        return NextResponse.json(
          { error: 'Type de rapport non supporté' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      title: reportTitle,
      type: reportType,
      generated: new Date().toISOString(),
      generatedBy: session.user?.name || 'Utilisateur',
      period: period,
      ...reportData
    });

  } catch (error) {
    console.error('Erreur lors de la génération du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

async function generateActiveMembersReport() {
  try {
    const activeMembers = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        isActiveMember: true
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        activeMemberSince: true,
        lastParticipationDate: true,
        profession: true,
        company: true,
        joinDate: true,
        isValidMember: true
      },
      orderBy: {
        activeMemberSince: 'desc'
      }
    });

    return {
      summary: {
        totalCount: activeMembers.length,
        avgActiveDuration: calculateAvgActiveDuration(activeMembers)
      },
      members: activeMembers
    };
  } catch (error) {
    console.error('Erreur génération rapport membres actifs:', error);
    return { summary: { totalCount: 0, avgActiveDuration: 0 }, members: [] };
  }
}

async function generateInactiveMembersReport() {
  try {
    const inactiveMembers = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        isActiveMember: false,
        isValidMember: true
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        lastParticipationDate: true,
        lastActiveStatusCheck: true,
        profession: true,
        company: true,
        joinDate: true,
        probationEndDate: true,
        activeMemberNotes: true
      },
      orderBy: {
        lastActiveStatusCheck: 'desc'
      }
    });

    return {
      summary: {
        totalCount: inactiveMembers.length,
        recentlyInactive: inactiveMembers.filter(m => 
          m.lastActiveStatusCheck && 
          new Date(m.lastActiveStatusCheck) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        ).length
      },
      members: inactiveMembers
    };
  } catch (error) {
    console.error('Erreur génération rapport membres inactifs:', error);
    return { summary: { totalCount: 0, recentlyInactive: 0 }, members: [] };
  }
}

async function generateUpToDateCotisationsReport() {
  try {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());

    const upToDateMembers = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        isValidMember: true,
        lastQuarterlyCotisationPaid: {
          gte: threeMonthsAgo
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        lastQuarterlyCotisationPaid: true,
        lastExceptionalCotisationPaid: true,
        cotisationDelay: true,
        profession: true,
        company: true,
        joinDate: true
      },
      orderBy: {
        lastQuarterlyCotisationPaid: 'desc'
      }
    });

    return {
      summary: {
        totalCount: upToDateMembers.length,
        avgDelay: upToDateMembers.reduce((sum, m) => sum + (m.cotisationDelay || 0), 0) / upToDateMembers.length || 0
      },
      members: upToDateMembers
    };
  } catch (error) {
    console.error('Erreur génération rapport cotisations à jour:', error);
    return { summary: { totalCount: 0, avgDelay: 0 }, members: [] };
  }
}

async function generateOverdueCotisationsReport() {
  try {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());

    const overdueMembers = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        isValidMember: true,
        OR: [
          { lastQuarterlyCotisationPaid: { lt: threeMonthsAgo } },
          { lastQuarterlyCotisationPaid: null }
        ]
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        lastQuarterlyCotisationPaid: true,
        lastExceptionalCotisationPaid: true,
        cotisationDelay: true,
        isEligibleForSupport: true,
        profession: true,
        company: true,
        joinDate: true
      },
      orderBy: {
        cotisationDelay: 'desc'
      }
    });

    return {
      summary: {
        totalCount: overdueMembers.length,
        avgDelay: overdueMembers.reduce((sum, m) => sum + (m.cotisationDelay || 0), 0) / overdueMembers.length || 0,
        eligibleForSupport: overdueMembers.filter(m => m.isEligibleForSupport).length
      },
      members: overdueMembers
    };
  } catch (error) {
    console.error('Erreur génération rapport retards cotisations:', error);
    return { summary: { totalCount: 0, avgDelay: 0, eligibleForSupport: 0 }, members: [] };
  }
}

async function generateNewMembersReport(startDate: Date) {
  try {
    const newMembers = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        joinDate: {
          gte: startDate
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        isValidMember: true,
        isActiveMember: true,
        profession: true,
        company: true,
        joinDate: true,
        graduationYear: true
      },
      orderBy: {
        joinDate: 'desc'
      }
    });

    return {
      summary: {
        totalCount: newMembers.length,
        validatedCount: newMembers.filter(m => m.isValidMember).length,
        activeCount: newMembers.filter(m => m.isActiveMember).length
      },
      members: newMembers
    };
  } catch (error) {
    console.error('Erreur génération rapport nouveaux membres:', error);
    return { summary: { totalCount: 0, validatedCount: 0, activeCount: 0 }, members: [] };
  }
}

async function generateMembersWithAidsReport(startDate: Date) {
  try {
    const membersWithAids = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        receivedAids: {
          some: {
            createdAt: {
              gte: startDate
            },
            isApproved: true
          }
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        profession: true,
        company: true,
        joinDate: true,
        receivedAids: {
          where: {
            createdAt: {
              gte: startDate
            },
            isApproved: true
          },
          select: {
            id: true,
            type: true,
            amount: true,
            description: true,
            approvedDate: true,
            isPaid: true,
            paidDate: true
          },
          orderBy: {
            approvedDate: 'desc'
          }
        }
      },
      orderBy: {
        lastName: 'asc'
      }
    });

    const totalAidsAmount = membersWithAids.reduce((sum, member) => 
      sum + member.receivedAids.reduce((memberSum, aid) => memberSum + aid.amount, 0), 0
    );

    const totalAidsCount = membersWithAids.reduce((sum, member) => 
      sum + member.receivedAids.length, 0
    );

    return {
      summary: {
        totalMembersCount: membersWithAids.length,
        totalAidsCount: totalAidsCount,
        totalAidsAmount: totalAidsAmount,
        avgAidPerMember: membersWithAids.length > 0 ? totalAidsAmount / membersWithAids.length : 0
      },
      members: membersWithAids
    };
  } catch (error) {
    console.error('Erreur génération rapport membres avec aides:', error);
    return { summary: { totalMembersCount: 0, totalAidsCount: 0, totalAidsAmount: 0, avgAidPerMember: 0 }, members: [] };
  }
}

async function generateMembersWithoutAidsReport() {
  try {
    const membersWithoutAids = await prisma.user.findMany({
      where: {
        role: { not: 'SYSTEM_ADMIN' },
        isValidMember: true,
        receivedAids: {
          none: {
            isApproved: true
          }
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        memberNumber: true,
        memberStatus: true,
        profession: true,
        company: true,
        joinDate: true,
        isActiveMember: true,
        lastParticipationDate: true
      },
      orderBy: {
        joinDate: 'asc'
      }
    });

    return {
      summary: {
        totalCount: membersWithoutAids.length,
        activeMembers: membersWithoutAids.filter(m => m.isActiveMember).length,
        longTermMembers: membersWithoutAids.filter(m => 
          new Date().getTime() - new Date(m.joinDate).getTime() > 365 * 24 * 60 * 60 * 1000 * 2 // Plus de 2 ans
        ).length
      },
      members: membersWithoutAids
    };
  } catch (error) {
    console.error('Erreur génération rapport membres sans aides:', error);
    return { summary: { totalCount: 0, activeMembers: 0, longTermMembers: 0 }, members: [] };
  }
}

function calculateAvgActiveDuration(members: any[]) {
  const now = new Date();
  const durations = members
    .filter(m => m.activeMemberSince)
    .map(m => (now.getTime() - new Date(m.activeMemberSince).getTime()) / (1000 * 60 * 60 * 24)); // en jours
  
  return durations.length > 0 ? durations.reduce((sum, d) => sum + d, 0) / durations.length : 0;
}
