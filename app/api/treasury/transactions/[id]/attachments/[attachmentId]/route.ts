
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canAccessTreasuryModule } from '@/lib/permissions';
import { unlink } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; attachmentId: string } }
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

    // Get attachment details
    const attachment = await prisma.transactionAttachment.findUnique({
      where: {
        id: params.attachmentId,
      },
    });

    if (!attachment) {
      return NextResponse.json(
        { error: 'Pièce jointe non trouvée' },
        { status: 404 }
      );
    }

    // Verify attachment belongs to the transaction
    if (attachment.transactionId !== params.id) {
      return NextResponse.json(
        { error: 'Pièce jointe non associée à cette transaction' },
        { status: 400 }
      );
    }

    try {
      // Delete file from filesystem
      const filePath = path.join(process.cwd(), 'public', attachment.filePath);
      await unlink(filePath);
    } catch (fileError) {
      console.warn('Could not delete file from filesystem:', fileError);
      // Continue with database deletion even if file deletion fails
    }

    // Delete from database
    await prisma.transactionAttachment.delete({
      where: {
        id: params.attachmentId,
      },
    });

    return NextResponse.json({
      message: 'Pièce justificative supprimée avec succès',
    });

  } catch (error) {
    console.error('Attachment delete error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la pièce jointe' },
      { status: 500 }
    );
  }
}
