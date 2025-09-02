
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import twilio from 'twilio';

// Vérification de la configuration Twilio
function checkTwilioConfig() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

  return {
    isConfigured: !!(accountSid && authToken && phoneNumber),
    accountSid,
    authToken,
    phoneNumber
  };
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const config = checkTwilioConfig();
    
    return NextResponse.json({
      smsEnabled: config.isConfigured,
      provider: 'Twilio',
      fromNumber: config.phoneNumber || 'Non configuré',
      testMode: true, // Mode test par défaut
      configuration: {
        accountSid: config.accountSid ? `${config.accountSid.substring(0, 8)}...` : 'Non défini',
        authToken: config.authToken ? '••••••••••••••••' : 'Non défini',
        phoneNumber: config.phoneNumber || 'Non défini'
      }
    });

  } catch (error) {
    console.error('Erreur lors de la vérification du statut SMS:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la vérification du statut SMS' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { to, message, type = 'SYSTEM', priority = 'MEDIUM' } = await request.json();

    if (!to || !message) {
      return NextResponse.json({ error: 'Numéro et message requis' }, { status: 400 });
    }

    const config = checkTwilioConfig();
    
    if (!config.isConfigured) {
      return NextResponse.json({ 
        error: 'Configuration Twilio incomplète',
        details: 'Vérifiez TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN et TWILIO_PHONE_NUMBER'
      }, { status: 400 });
    }

    // Initialiser le client Twilio
    const client = twilio(config.accountSid, config.authToken);

    // Formatage du numéro de téléphone
    let formattedPhoneNumber = to.replace(/\s/g, '');
    if (formattedPhoneNumber.startsWith('0')) {
      // Remplacer le premier 0 par +225 (indicatif Côte d'Ivoire)
      formattedPhoneNumber = '+225' + formattedPhoneNumber.substring(1);
    } else if (!formattedPhoneNumber.startsWith('+')) {
      formattedPhoneNumber = '+' + formattedPhoneNumber;
    }

    // Préfixe du message selon le type et la priorité
    let messagePrefix = '';
    
    if (priority === 'HIGH') {
      messagePrefix = '🔴 URGENT - ';
    } else if (priority === 'MEDIUM') {
      messagePrefix = '🔵 ';
    }

    const typeLabels: Record<string, string> = {
      'FINANCIAL': '💰 Finance',
      'EVENT': '📅 Événement',
      'DOCUMENT': '📄 Document',
      'AID': '🤝 Aide',
      'MEMBERSHIP': '👥 Membre',
      'REPORT': '📊 Rapport',
      'SYSTEM': '⚙️ Système'
    };

    const fullMessage = `${messagePrefix}${typeLabels[type] || ''}${typeLabels[type] ? ' - ' : ''}${message}

AmiTS 2001 - INPHB - Association des Ingénieurs des Télécoms de l'INPHB`;

    // Envoyer le SMS
    const result = await client.messages.create({
      body: fullMessage,
      from: config.phoneNumber,
      to: formattedPhoneNumber
    });

    console.log(`SMS envoyé avec succès: ${result.sid}`);

    return NextResponse.json({
      success: true,
      messageId: result.sid,
      status: result.status,
      to: formattedPhoneNumber,
      message: 'SMS envoyé avec succès!'
    });

  } catch (error: any) {
    console.error('Erreur lors de l\'envoi du SMS:', error);
    
    // Gestion des erreurs spécifiques à Twilio
    if (error.code) {
      const twilioErrorMessages: Record<string, string> = {
        '21211': 'Numéro de téléphone invalide',
        '21408': 'Impossible de router vers ce numéro',
        '21610': 'SMS bloqué par le destinataire',
        '21614': 'Numéro de téléphone invalide',
        '20003': 'Erreur d\'authentification Twilio'
      };
      
      return NextResponse.json({ 
        error: twilioErrorMessages[error.code] || `Erreur Twilio: ${error.message}`,
        code: error.code
      }, { status: 400 });
    }

    return NextResponse.json(
      { error: 'Erreur lors de l\'envoi du SMS' },
      { status: 500 }
    );
  }
}
