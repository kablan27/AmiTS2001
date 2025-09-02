

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Seuls les administrateurs système peuvent accéder aux statistiques historiques
    if (!session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // Date de fondation de l'association
    const foundationDate = new Date('2020-03-07');

    // Statistiques globales
    const totalMembers = await prisma.user.count({
      where: {
        isSystemAdmin: false, // Exclure les admins système
      }
    });

    const foundingMembers = await prisma.user.count({
      where: {
        isSystemAdmin: false,
        joinDate: {
          lte: new Date('2020-12-31') // Membres ayant rejoint en 2020
        }
      }
    });

    const totalTransactions = await prisma.transaction.count();
    const totalEvents = await prisma.event.count();
    const totalDocuments = await prisma.document.count();

    // Répartition des membres par année
    const membersByYear: Record<string, number> = {};
    const membersData = await prisma.user.groupBy({
      by: ['joinDate'],
      where: {
        isSystemAdmin: false,
        joinDate: {
          gte: foundationDate
        }
      },
      _count: {
        id: true
      }
    });

    membersData.forEach((item) => {
      if (item.joinDate) {
        const year = item.joinDate.getFullYear().toString();
        membersByYear[year] = (membersByYear[year] || 0) + item._count.id;
      }
    });

    // Répartition des transactions par année
    const transactionsByYear: Record<string, number> = {};
    const transactionsData = await prisma.transaction.groupBy({
      by: ['transactionDate'],
      where: {
        transactionDate: {
          gte: foundationDate
        }
      },
      _count: {
        id: true
      }
    });

    transactionsData.forEach((item) => {
      const year = item.transactionDate.getFullYear().toString();
      transactionsByYear[year] = (transactionsByYear[year] || 0) + item._count.id;
    });

    return NextResponse.json({
      totalMembers,
      foundingMembers,
      totalTransactions,
      totalEvents,
      totalDocuments,
      startDate: foundationDate.toISOString(),
      membersByYear,
      transactionsByYear
    });

  } catch (error) {
    console.error('Erreur lors du calcul des statistiques historiques:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

