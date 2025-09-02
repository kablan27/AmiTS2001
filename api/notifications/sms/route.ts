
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
        { error: 'Accès non autorisé. Seuls les administrateurs peuvent envoyer des SMS.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    
    // Validation des données
    if (!body.to || !body.message) {
      return NextResponse.json(
        { error: 'Numéro de téléphone et message requis' },
        { status: 400 }
      );
    }

    const smsNotification: SMSNotification = {
      to: body.to,
      message: body.message,
      type: body.type || 'SYSTEM',
      priority: body.priority || 'MEDIUM'
    };

    const result = await smsService.sendSMS(smsNotification);

    if (result.success) {
      return NextResponse.json({
        success: true,
        messageId: result.messageId,
        message: 'SMS envoyé avec succès'
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Erreur lors de l\'envoi du SMS' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Erreur API SMS:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentification requise' },
        { status: 401 }
      );
    }

    // Retourner le statut du service SMS Twilio
    const status = smsService.getStatus();
    
    return NextResponse.json({
      smsEnabled: status.configured,
      provider: status.provider,
      fromNumber: status.fromNumber,
      testMode: process.env.NODE_ENV !== 'production'
    });

  } catch (error) {
    console.error('Erreur API SMS status:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
