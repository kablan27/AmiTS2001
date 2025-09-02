
import { NextRequest, NextResponse } from 'next/server';
import { resendEmailService } from '@/lib/email-resend';
import { improvedEmailService } from '@/lib/email-improved';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // Vérifier l'authentification et les permissions d'admin
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = session.user as any;
    if (!user.role || (user.role !== 'SYSTEM_ADMIN' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Permissions insuffisantes' }, { status: 403 });
    }

    const { testEmail, service } = await request.json();
    
    if (!testEmail) {
      return NextResponse.json({ error: 'Email de test requis' }, { status: 400 });
    }

    const results = {
      resend: { configured: false, success: false, error: '', messageId: '' },
      improved: { configured: false, success: false, error: '', messageId: '' },
      requestedService: service || 'resend'
    };

    // Test du service demandé ou tous les services
    if (!service || service === 'resend') {
      // Test Resend
      console.log('🧪 Test du service Resend...');
      results.resend.configured = resendEmailService.configured;
      
      if (results.resend.configured) {
        try {
          const template = resendEmailService.generateTemplate('SYSTEM', {
            title: 'Test du service email Resend',
            message: 'Si vous recevez ce message, le service Resend fonctionne parfaitement ! Ceci est un email de test envoyé depuis l\'application AmiTS 2001 - INPHB.',
            userName: user.firstName || 'Administrateur',
            priority: 'HIGH'
          });

          const result = await resendEmailService.sendEmail({
            to: testEmail,
            subject: template.subject,
            html: template.html,
            text: template.text,
            priority: 'HIGH'
          });

          results.resend.success = result.success;
          results.resend.error = result.error || '';
          results.resend.messageId = result.messageId || '';
        } catch (error: any) {
          results.resend.error = error.message;
        }
      } else {
        results.resend.error = 'Service Resend non configuré - vérifiez RESEND_API_KEY';
      }
    }

    if (!service || service === 'improved') {
      // Test service amélioré (Hostinger)
      console.log('🧪 Test du service email amélioré...');
      results.improved.configured = improvedEmailService.configured;
      
      if (results.improved.configured) {
        try {
          const template = improvedEmailService.generateTemplate('SYSTEM', {
            title: 'Test du service email amélioré (Hostinger)',
            message: 'Si vous recevez ce message, le service Hostinger SMTP fonctionne parfaitement ! Ceci est un email de test envoyé depuis l\'application AmiTS 2001 - INPHB.',
            userName: user.firstName || 'Administrateur',
            priority: 'HIGH'
          });

          const result = await improvedEmailService.sendEmail({
            to: testEmail,
            subject: template.subject,
            html: template.html,
            text: template.text,
            priority: 'HIGH'
          });

          results.improved.success = result.success;
          results.improved.error = result.error || '';
          results.improved.messageId = result.messageId || '';
        } catch (error: any) {
          results.improved.error = error.message;
        }
      } else {
        results.improved.error = 'Service amélioré non configuré - vérifiez les variables SMTP';
      }
    }

    // Statut global
    const anySuccess = results.resend.success || results.improved.success;
    const status = anySuccess ? 200 : 500;

    return NextResponse.json({ 
      message: anySuccess ? 'Test réussi' : 'Échec des tests',
      results,
      summary: {
        resendStatus: results.resend.configured ? (results.resend.success ? '✅ Opérationnel' : '❌ Échec') : '⚠️ Non configuré',
        improvedStatus: results.improved.configured ? (results.improved.success ? '✅ Opérationnel' : '❌ Échec') : '⚠️ Non configuré',
        recommendation: results.resend.success ? 'Resend recommandé (moderne et fiable)' : 
                        results.improved.success ? 'Service amélioré fonctionnel' : 'Aucun service email opérationnel'
      }
    }, { status });

  } catch (error: any) {
    console.error('Erreur test email:', error);
    return NextResponse.json({ 
      error: 'Erreur interne du serveur',
      details: error.message 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = session.user as any;
    if (!user.role || (user.role !== 'SYSTEM_ADMIN' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Permissions insuffisantes' }, { status: 403 });
    }

    // Retourner le statut des services
    const status = {
      resend: resendEmailService.getStatus(),
      improved: improvedEmailService.getStatus(),
      environment: {
        resendApiKey: !!process.env.RESEND_API_KEY,
        fromEmail: !!process.env.FROM_EMAIL,
        emailHost: !!process.env.EMAIL_HOST,
        emailUser: !!process.env.EMAIL_USER,
        emailPass: !!process.env.EMAIL_PASS
      }
    };

    return NextResponse.json({ 
      message: 'Statut des services email',
      status 
    });

  } catch (error: any) {
    console.error('Erreur statut email:', error);
    return NextResponse.json({ 
      error: 'Erreur interne du serveur',
      details: error.message 
    }, { status: 500 });
  }
}
