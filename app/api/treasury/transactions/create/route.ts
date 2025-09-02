
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageFinances } from '@/lib/permissions';
import { TransactionType, TransactionStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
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
    
    if (!isSystemAdmin && !canManageFinances(userRole)) {
      return NextResponse.json(
        { error: 'Permission insuffisante pour créer des transactions' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      type,
      amount,
      description,
      userId,
      fiscalYear,
      quarter,
      transactionDate,
      status = 'COMPLETED',
      generateReceipt = true,
    } = body;

    // Validation
    if (!type || !amount || !fiscalYear || !transactionDate) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { error: 'Le montant doit être positif' },
        { status: 400 }
      );
    }

    // Verify that the user exists (only if it's not a special entity)
    let targetUser = null;
    const specialEntities = ['ASSOCIATION', 'BUREAU_EXECUTIF'];
    
    if (userId && !specialEntities.includes(userId)) {
      targetUser = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!targetUser) {
        return NextResponse.json(
          { error: 'Membre non trouvé' },
          { status: 404 }
        );
      }
    }

    // Validation for member-specific transaction types
    const memberSpecificTypes = ['ADHESION_COTISATION', 'QUARTERLY_COTISATION'];
    if (memberSpecificTypes.includes(type) && (!userId || specialEntities.includes(userId))) {
      return NextResponse.json(
        { error: 'Les cotisations d\'adhésion et trimestrielles doivent être associées à un membre spécifique' },
        { status: 400 }
      );
    }

    // Check if quarterly cotisation needs a quarter
    if (type === 'QUARTERLY_COTISATION' && !quarter) {
      return NextResponse.json(
        { error: 'Le trimestre est requis pour les cotisations trimestrielles' },
        { status: 400 }
      );
    }

    // Create the transaction
    const transactionData: any = {
      type: type as TransactionType,
      status: status as TransactionStatus,
      amount: parseFloat(amount),
      description: description || null,
      fiscalYear,
      quarter: quarter || null,
      transactionDate: new Date(transactionDate),
      paidDate: status === 'COMPLETED' ? new Date(transactionDate) : null,
    };

    // Only add userId if it's not a special entity
    if (userId && !specialEntities.includes(userId)) {
      transactionData.userId = userId;
    } else if (userId && specialEntities.includes(userId)) {
      // Store special entity type in description if no description provided
      if (!description) {
        transactionData.description = userId === 'ASSOCIATION' 
          ? 'Transaction concernant toute l\'association'
          : 'Transaction concernant le bureau exécutif';
      }
    }

    const transaction = await prisma.transaction.create({
      data: transactionData,
      include: {
        user: targetUser ? {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberNumber: true,
          },
        } : false,
      },
    });

    // Generate receipt if requested and transaction is completed
    let receipt = null;
    if (generateReceipt && status === 'COMPLETED') {
      try {
        receipt = await prisma.receipt.create({
          data: {
            transactionId: transaction.id,
            receiptNumber: `REC-${fiscalYear}-${transaction.id.slice(-6).toUpperCase()}`,
          },
        });
      } catch (receiptError) {
        console.error('Error creating receipt:', receiptError);
        // Continue without receipt - don't fail the transaction
      }
    }

    return NextResponse.json({
      message: 'Transaction créée avec succès',
      transaction: {
        ...transaction,
        receipt,
      },
    });

  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la transaction' },
      { status: 500 }
    );
  }
}
