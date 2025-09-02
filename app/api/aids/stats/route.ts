
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (!session.user.isValidMember && !session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    console.log('📊 Calcul des statistiques des programmes d\'aide...');

    // Statistiques des programmes d'aide
    const totalPrograms = await prisma.aidProgram.count();
    const activePrograms = await prisma.aidProgram.count({
      where: { status: 'ACTIVE' }
    });

    // Montants totaux
    const totalTargetAmount = await prisma.aidProgram.aggregate({
      _sum: { targetAmount: true }
    });

    const totalCurrentAmount = await prisma.aidProgram.aggregate({
      _sum: { currentAmount: true }
    });

    // Nombre total de bénéficiaires (demandes approuvées)
    const totalBeneficiaries = await prisma.aidApplication.count({
      where: { status: 'APPROVED' }
    });

    // Demandes en attente
    const pendingApplications = await prisma.aidApplication.count({
      where: { status: 'PENDING' }
    });

    // Taux de réalisation
    const realizationRate = totalTargetAmount._sum.targetAmount && totalCurrentAmount._sum.currentAmount
      ? Math.round((totalCurrentAmount._sum.currentAmount / totalTargetAmount._sum.targetAmount) * 100)
      : 0;

    // Programmes par catégorie
    const programsByCategory = await prisma.aidProgram.groupBy({
      by: ['category'],
      _count: true,
      _sum: {
        targetAmount: true,
        currentAmount: true,
      }
    });

    // Programmes par statut
    const programsByStatus = await prisma.aidProgram.groupBy({
      by: ['status'],
      _count: true,
    });

    // Évolution mensuelle (derniers 12 mois)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const monthlyStats = await prisma.aidProgram.findMany({
      where: {
        createdAt: {
          gte: oneYearAgo
        }
      },
      select: {
        createdAt: true,
        targetAmount: true,
        currentAmount: true,
      }
    });

    const stats = {
      overview: {
        totalPrograms,
        activePrograms,
        totalBeneficiaries,
        pendingApplications,
        totalTargetAmount: totalTargetAmount._sum.targetAmount || 0,
        totalCurrentAmount: totalCurrentAmount._sum.currentAmount || 0,
        realizationRate,
      },
      byCategory: programsByCategory.map(cat => ({
        category: cat.category,
        count: cat._count,
        targetAmount: cat._sum.targetAmount || 0,
        currentAmount: cat._sum.currentAmount || 0,
      })),
      byStatus: programsByStatus.map(status => ({
        status: status.status,
        count: status._count,
      })),
      monthlyEvolution: monthlyStats,
    };

    console.log('✅ Statistiques calculées:', {
      totalPrograms: stats.overview.totalPrograms,
      activePrograms: stats.overview.activePrograms,
      totalBeneficiaries: stats.overview.totalBeneficiaries,
    });

    return NextResponse.json(stats);
  } catch (error) {
    console.error('❌ Erreur lors du calcul des statistiques:', error);
    return NextResponse.json(
      { error: 'Erreur lors du calcul des statistiques' },
      { status: 500 }
    );
  }
}
