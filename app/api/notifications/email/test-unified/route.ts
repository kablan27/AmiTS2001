
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { unifiedEmailService } from '@/lib/email-unified';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.role || session.user.role !== 'SYSTEM_ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    const { testEmail, service } = await request.json();

    if (!testEmail) {
      return NextResponse.json(
        { success: false, error: 'Email de test requis' },
        { status: 400 }
      );
    }

    // Test de tous les services
    console.log('🔍 Test de tous les services d\'email...');
    const serviceStatus = await unifiedEmailService.testAllServices();

    // Préparation de l'email de test
    const template = unifiedEmailService.generateTemplate('SYSTEM', {
      title: 'Test d\'envoi d\'email - AmiTS 2001 - INPHB',
      message: `Ceci est un email de test envoyé depuis l'application AmiTS 2001 - INPHB. Si vous recevez cet email, la configuration fonctionne correctement !

Détails du test :
- Date : ${new Date().toLocaleString('fr-FR')}
- Service utilisé : ${service || 'Automatique (meilleur disponible)'}
- Destinataire : ${testEmail}

L'application utilisera automatiquement le meilleur service disponible pour l'envoi d'emails.`,
      userName: session.user.name || 'Administrateur',
      priority: 'HIGH'
    });

    // Tentative d'envoi
    const result = await unifiedEmailService.sendEmail({
      to: testEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
      priority: 'HIGH'
    });

    return NextResponse.json({
      success: result.success,
      message: result.success 
        ? `Email de test envoyé avec succès via ${result.service}!`
        : 'Échec de l\'envoi d\'email',
      emailResult: result,
      serviceStatus,
      serviceUsed: result.service,
      allServicesStatus: unifiedEmailService.getStatus(),
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Erreur test email unifié:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur lors du test',
      details: error.message
    }, { status: 500 });
  }
}
