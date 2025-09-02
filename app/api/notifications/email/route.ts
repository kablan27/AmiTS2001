

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { unifiedEmailService } from '@/lib/email-unified';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Vérifier le statut du service email
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    console.log('🔍 Vérification du service email...');

    // Test de tous les services
    const allServicesTest = await unifiedEmailService.testAllServices();
    
    const status = {
      emailEnabled: Object.values(allServicesTest).some((service: any) => service.configured && service.working !== false),
      provider: 'Service Email Unifié',
      fromEmail: process.env.FROM_EMAIL || process.env.EMAIL_USER || 'Non configuré',
      fromName: process.env.FROM_NAME || 'AmiTS 2001 - INPHB',
      services: allServicesTest,
      allServicesStatus: unifiedEmailService.getStatus(),
      configuration: {
        smtp_host: process.env.EMAIL_HOST || 'Non configuré',
        smtp_port: process.env.EMAIL_PORT || 'Non configuré',
        smtp_secure: process.env.EMAIL_SECURE === 'true' ? 'SSL/TLS' : 'STARTTLS',
        smtp_user: process.env.EMAIL_USER ? `${process.env.EMAIL_USER.split('@')[0]}@***` : 'Non configuré',
        smtp_configured: process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS ? 'Configuré' : 'Non configuré'
      }
    };

    console.log('📊 Statut email:', status);

    return NextResponse.json(status);

  } catch (error: any) {
    console.error('Erreur vérification statut email:', error);
    return NextResponse.json({
      emailEnabled: false,
      provider: 'Hostinger SMTP',
      error: error.message,
      connectionTest: {
        success: false,
        error: error.message
      }
    });
  }
}

// POST - Envoyer un email de test
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { to, subject, message, type = 'SYSTEM', priority = 'MEDIUM', userName } = await request.json();

    if (!to || !subject || !message) {
      return NextResponse.json({ error: 'Destinataire, sujet et message requis' }, { status: 400 });
    }

    console.log(`📧 Envoi d'email de test vers ${to}...`);

    // Générer le template avec le service unifié
    const template = unifiedEmailService.generateTemplate(type, {
      title: subject,
      message: message,
      userName: userName || 'Utilisateur test',
      priority: priority
    });

    // Envoyer l'email avec le service unifié (choisira automatiquement le meilleur service)
    const result = await unifiedEmailService.sendEmail({
      to: to,
      subject: template.subject,
      html: template.html,
      text: template.text,
      priority: priority
    });

    if (result.success) {
      // Enregistrer la notification dans la base de données
      try {
        await prisma.notification.create({
          data: {
            type: type,
            title: subject,
            message: message,
            recipientId: session.user.id,
            isSent: true,
            sentAt: new Date()
          }
        });
      } catch (dbError) {
        console.warn('Erreur enregistrement notification:', dbError);
        // On ne fait pas échouer l'envoi si l'enregistrement en BDD échoue
      }

      console.log(`✅ Email test envoyé avec succès via ${result.service}: ${result.messageId}`);
      
      return NextResponse.json({
        success: true,
        message: `Email envoyé avec succès vers ${to} via ${result.service}`,
        messageId: result.messageId,
        service: result.service
      });
    } else {
      console.error('❌ Erreur envoi email test:', result.error);
      return NextResponse.json({ 
        error: result.error || 'Erreur lors de l\'envoi de l\'email' 
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Erreur POST email:', error);
    
    // Messages d'erreur spécifiques
    if (error.code === 'EAUTH' || error.responseCode === 535) {
      return NextResponse.json({ 
        error: 'Erreur d\'authentification (535) - Vérifiez que l\'adresse email existe dans votre panneau Hostinger et que le mot de passe est correct' 
      }, { status: 500 });
    }
    
    return NextResponse.json(
      { error: 'Erreur lors de l\'envoi de l\'email: ' + error.message },
      { status: 500 }
    );
  }
}

