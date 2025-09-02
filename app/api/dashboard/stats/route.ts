
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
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

    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    // Treasury stats
    const [
      totalIncome,
      totalExpenses,
      monthlyIncome,
      monthlyExpenses,
      pendingTransactions,
      generatedReceipts,
    ] = await Promise.all([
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
      
      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          type: {
            in: [TransactionType.EXPENSE, TransactionType.FINANCIAL_AID],
          },
        },
        _sum: { amount: true },
      }),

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

      prisma.transaction.count({
        where: {
          status: TransactionStatus.PENDING,
        },
      }),

      // Count transactions with generated receipts
      prisma.transaction.count({
        where: {
          status: TransactionStatus.COMPLETED,
          receipt: {
            isNot: null,
          },
        },
      }),
    ]);

    // Members stats
    const [totalMembers, activeMembers, newMembersThisMonth] = await Promise.all([
      prisma.user.count({
        where: { isSystemAdmin: false }
      }),
      
      prisma.user.count({
        where: { 
          memberStatus: 'ACTIVE',
          isValidMember: true,
          isSystemAdmin: false 
        }
      }),
      
      prisma.user.count({
        where: {
          isSystemAdmin: false,
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
    ]);

    // Events stats  
    const [upcomingEvents, totalEvents] = await Promise.all([
      prisma.event.count({
        where: {
          date: {
            gte: currentDate,
          },
        },
      }),
      
      prisma.event.count(),
    ]);

    // Recent activities data
    const [recentTransactions, upcomingEventsData, overdueCotisations] = await Promise.all([
      // Get 3 most recent completed transactions
      prisma.transaction.findMany({
        where: {
          status: TransactionStatus.COMPLETED,
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: {
          paidDate: 'desc',
        },
        take: 3,
      }),

      // Get next upcoming event
      prisma.event.findFirst({
        where: {
          date: {
            gte: currentDate,
          },
        },
        orderBy: {
          date: 'asc',
        },
      }),

      // Count users with overdue cotisations (no transaction in last 3 months)
      prisma.user.count({
        where: {
          isValidMember: true,
          memberStatus: 'ACTIVE',
          isSystemAdmin: false,
          transactions: {
            none: {
              status: TransactionStatus.COMPLETED,
              type: {
                in: [
                  TransactionType.ADHESION_COTISATION,
                  TransactionType.QUARTERLY_COTISATION,
                  TransactionType.EXCEPTIONAL_COTISATION,
                ],
              },
              paidDate: {
                gte: new Date(Date.now() - 3 * 30 * 24 * 60 * 60 * 1000), // 3 months ago
              },
            },
          },
        },
      }),
    ]);

    const totalBalance = (totalIncome?._sum?.amount || 0) - (totalExpenses?._sum?.amount || 0);

    const stats = {
      treasury: {
        totalBalance,
        monthlyIncome: monthlyIncome?._sum?.amount || 0,
        monthlyExpenses: monthlyExpenses?._sum?.amount || 0,
        pendingTransactions,
        generatedReceipts,
      },
      members: {
        totalMembers,
        activeMembers,
        newMembers: newMembersThisMonth,
      },
      events: {
        upcomingEvents,
        totalEvents,
      },
      recentActivities: {
        transactions: recentTransactions.map(transaction => ({
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          paidDate: transaction.paidDate,
          userName: transaction.user ? `${transaction.user.firstName} ${transaction.user.lastName}` : null,
        })),
        nextEvent: upcomingEventsData ? {
          id: upcomingEventsData.id,
          title: upcomingEventsData.title,
          date: upcomingEventsData.date,
        } : null,
        overdueCotisationsCount: overdueCotisations,
      },
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
}
