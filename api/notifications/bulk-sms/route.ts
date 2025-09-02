
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { smsService } from '@/lib/sms';
import { SMSNotification } from '@/types/notifications';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Accès non autorisé. Seuls les administrateurs peuvent envoyer des SMS en lot.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    
    // Validation des données
    if (!body.notifications || !Array.isArray(body.notifications)) {
      return NextResponse.json(
        { error: 'Liste de notifications requise' },
        { status: 400 }
      );
    }

    // Validation de chaque notification
    const smsNotifications: SMSNotification[] = body.notifications.map((notif: any) => {
      if (!notif.to || !notif.message) {
        throw new Error('Chaque notification doit avoir un destinataire et un message');
      }
      
      return {
        to: notif.to,
        message: notif.message,
        type: notif.type || 'SYSTEM',
        priority: notif.priority || 'MEDIUM'
      };
    });

    // Limite de sécurité pour les envois en lot
    if (smsNotifications.length > 100) {
      return NextResponse.json(
        { error: 'Maximum 100 SMS par envoi en lot' },
        { status: 400 }
      );
    }

    const result = await smsService.sendBulkSMS(smsNotifications);

    return NextResponse.json({
      success: true,
      totalSent: result.success,
      totalFailed: result.failed,
      details: result.results,
      message: `${result.success} SMS envoyés avec succès, ${result.failed} échecs`
    });

  } catch (error) {
    console.error('Erreur API SMS en lot:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
