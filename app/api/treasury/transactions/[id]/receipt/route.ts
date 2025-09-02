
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

    // Get the receipt by transaction ID
    const receipt = await prisma.receipt.findUnique({
      where: {
        transactionId: params.id,
      },
      include: {
        transaction: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                memberNumber: true,
                address: true,
                city: true,
              },
            },
          },
        },
      },
    });

    if (!receipt) {
      return NextResponse.json(
        { error: 'Reçu non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      receipt,
    });

  } catch (error) {
    console.error('Receipt details error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des détails du reçu' },
      { status: 500 }
    );
  }
}
