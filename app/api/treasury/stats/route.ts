
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canAccessTreasuryModule } from '@/lib/permissions';
import { TransactionType, TransactionStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const userRole = session.user.role as any;
    const isSystemAdmin = session.user.isSystemAdmin;
    
    if (!isSystemAdmin && !canAccessTreasuryModule(userRole)) {
      return NextResponse.json(
        { error: 'Accès non autorisé au module trésorerie' },
        { status: 403 }
      );
    }

    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    // Calculate treasury statistics
    const [
      totalIncome,
      totalExpenses,
      monthlyIncome,
      monthlyExpenses,
      pendingTransactions,
      totalTransactions,
      currentMonthTransactions,
    ] = await Promise.all([
      // Total income
      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          type: {
            in: [
              TransactionType.ADHESION_COTISATION,
              TransactionType.QUARTERLY_COTISATION,
              TransactionType.EXCEPTIONAL_COTISATION,
              TransactionType.DONATION,
            ],
          },
        },
        _sum: { amount: true },
      }),
      
      // Total expenses
      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          type: {
            in: [TransactionType.EXPENSE, TransactionType.FINANCIAL_AID],
          },
        },
        _sum: { amount: true },
      }),

      // Monthly income
      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          type: {
            in: [
              TransactionType.ADHESION_COTISATION,
              TransactionType.QUARTERLY_COTISATION,
              TransactionType.EXCEPTIONAL_COTISATION,
              TransactionType.DONATION,
            ],
          },
          transactionDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        _sum: { amount: true },
      }),

      // Monthly expenses
      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          type: {
            in: [TransactionType.EXPENSE, TransactionType.FINANCIAL_AID],
          },
          transactionDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        _sum: { amount: true },
      }),

      // Pending transactions count
      prisma.transaction.count({
        where: {
          status: TransactionStatus.PENDING,
        },
      }),

      // Total transactions count
      prisma.transaction.count(),

      // Current month transactions count
      prisma.transaction.count({
        where: {
          transactionDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
    ]);

    const totalBalance = (totalIncome?._sum?.amount || 0) - (totalExpenses?._sum?.amount || 0);

    const stats = {
      totalBalance,
      monthlyIncome: monthlyIncome?._sum?.amount || 0,
      monthlyExpenses: monthlyExpenses?._sum?.amount || 0,
      pendingTransactions,
      totalTransactions,
      currentMonthTransactions,
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('Treasury stats error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques de trésorerie' },
      { status: 500 }
    );
  }
}
