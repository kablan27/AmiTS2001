
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Accès refusé - Administrateur système requis' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, action } = body;

    if (!userId || !action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Paramètres invalides' },
        { status: 400 }
      );
    }

    if (action === 'approve') {
      // Valider l'utilisateur
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { 
          isValidMember: true,
          emailVerified: new Date()
        }
      });

      // Créer une notification pour l'utilisateur
      await prisma.notification.create({
        data: {
          type: 'system',
          title: 'Candidature approuvée',
          message: `Félicitations ! Votre candidature à l'AmiTS 2001 - INPHB a été approuvée. Vous pouvez maintenant accéder à toutes les fonctionnalités de l'application.`,
          recipientId: userId,
          isGlobal: false
        }
      });

      return NextResponse.json({ 
        success: true, 
        message: 'Utilisateur validé avec succès',
        user: updatedUser 
      });
    } else {
      // Rejeter l'utilisateur (vous pourriez vouloir le supprimer ou le marquer différemment)
      await prisma.user.delete({
        where: { id: userId }
      });

      return NextResponse.json({ 
        success: true, 
        message: 'Utilisateur rejeté et supprimé' 
      });
    }
  } catch (error) {
    console.error('Erreur lors de la validation de l\'utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
