

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Seuls les administrateurs système peuvent ajouter des transactions historiques
    if (!session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const data = await request.json();

    // Validation des données
    if (!data.type || !data.amount || !data.transactionDate) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    // Créer la transaction historique
    const transaction = await prisma.transaction.create({
      data: {
        type: data.type,
        amount: data.amount,
        description: data.description || null,
        paymentMethod: data.paymentMethod || null,
        fiscalYear: data.fiscalYear || new Date(data.transactionDate).getFullYear().toString(),
        quarter: data.quarter || null,
        transactionDate: new Date(data.transactionDate),
        paidDate: data.paidDate ? new Date(data.paidDate) : null,
        status: data.status || 'COMPLETED',
        userId: data.userId || null, // Peut être null pour les transactions générales
      }
    });

    return NextResponse.json({
      success: true,
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        transactionDate: transaction.transactionDate,
        description: transaction.description
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création de la transaction historique:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

