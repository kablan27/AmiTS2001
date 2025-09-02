
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const notificationId = params.id;
    const { action } = await request.json();

    console.log('🔄 Action sur la notification:', notificationId, action);

    // Vérifier si la notification existe
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId }
    });

    if (!notification) {
      return NextResponse.json({ error: 'Notification non trouvée' }, { status: 404 });
    }

    let updatedMetadata = notification.metadata as any || {};

    switch (action) {
      case 'mark_read':
        updatedMetadata.read = true;
        updatedMetadata.readAt = new Date().toISOString();
        updatedMetadata.readBy = session.user.id;
        break;
      case 'mark_unread':
        updatedMetadata.read = false;
        delete updatedMetadata.readAt;
        delete updatedMetadata.readBy;
        break;
      default:
        return NextResponse.json({ error: 'Action non valide' }, { status: 400 });
    }

    // Mettre à jour la notification
    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        metadata: updatedMetadata
      }
    });

    console.log('✅ Notification mise à jour:', action);

    return NextResponse.json({
      success: true,
      notification: {
        id: updatedNotification.id,
        status: updatedMetadata.read ? 'READ' : 'UNREAD',
        updatedAt: updatedNotification.updatedAt.toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour de la notification:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la notification' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const notificationId = params.id;

    console.log('🗑️ Suppression de la notification:', notificationId);

    // Vérifier si la notification existe
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId }
    });

    if (!notification) {
      return NextResponse.json({ error: 'Notification non trouvée' }, { status: 404 });
    }

    // Supprimer la notification
    await prisma.notification.delete({
      where: { id: notificationId }
    });

    console.log('✅ Notification supprimée avec succès');

    return NextResponse.json({ 
      success: true,
      message: 'Notification supprimée avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur lors de la suppression de la notification:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la notification' },
      { status: 500 }
    );
  }
}
