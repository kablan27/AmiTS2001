
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Accès refusé - Administrateur système requis' },
        { status: 403 }
      );
    }

    // Statistiques des utilisateurs
    const totalUsers = await prisma.user.count();
    const totalMembers = await prisma.user.count({
      where: { isValidMember: true, isSystemAdmin: false }
    });
    const pendingValidations = await prisma.user.count({
      where: { isValidMember: false, isSystemAdmin: false }
    });

    // Statistiques des transactions
    const transactionStats = await prisma.transaction.aggregate({
      _count: { id: true },
      _sum: { amount: true }
    });

    // Événements actifs
    const activeEvents = await prisma.event.count({
      where: {
        date: { gte: new Date() }
      }
    });

    const stats = {
      totalUsers,
      totalMembers,
      pendingValidations,
      totalTransactions: transactionStats._count.id || 0,
      totalAmount: transactionStats._sum.amount || 0,
      activeEvents
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
