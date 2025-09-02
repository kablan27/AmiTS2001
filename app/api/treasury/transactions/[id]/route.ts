
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canAccessTreasuryModule } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const transaction = await prisma.transaction.findUnique({
      where: {
        id: params.id,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            memberNumber: true,
            memberStatus: true,
          },
        },
        receipt: {
          select: {
            id: true,
            receiptNumber: true,
            pdfUrl: true,
            issueDate: true,
          },
        },
        attachments: true,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      transaction,
    });

  } catch (error) {
    console.error('Transaction details error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des détails de la transaction' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const data = await req.json();

    const updatedTransaction = await prisma.transaction.update({
      where: {
        id: params.id,
      },
      data: {
        status: data.status,
        amount: parseFloat(data.amount),
        description: data.description,
        type: data.type,
        paymentMethod: data.paymentMethod,
        paymentReference: data.paymentReference || null,
        fiscalYear: data.fiscalYear,
        quarter: data.quarter || null,
        transactionDate: data.transactionDate ? new Date(data.transactionDate) : undefined,
        paidDate: data.paidDate ? new Date(data.paidDate) : null,
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            memberNumber: true,
            memberStatus: true,
          },
        },
        receipt: {
          select: {
            id: true,
            receiptNumber: true,
            pdfUrl: true,
            issueDate: true,
          },
        },
        attachments: true,
      },
    });

    return NextResponse.json({
      transaction: updatedTransaction,
    });

  } catch (error) {
    console.error('Transaction update error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la transaction' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    await prisma.transaction.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({
      message: 'Transaction supprimée avec succès',
    });

  } catch (error) {
    console.error('Transaction delete error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la transaction' },
      { status: 500 }
    );
  }
}
