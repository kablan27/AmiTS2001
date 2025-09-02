

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { improvedEmailService } from '@/lib/email-improved';
import { emailService } from '@/lib/email';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.role || session.user.role !== 'SYSTEM_ADMIN') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { recipientType, recipients, subject, message, type = 'SYSTEM', priority = 'MEDIUM' } = await request.json();

    if (!subject || !message) {
      return NextResponse.json({ error: 'Sujet et message requis' }, { status: 400 });
    }

    let emailList: string[] = [];

    // Récupérer les destinataires selon le type
    try {
      if (recipientType === 'custom') {
        if (!recipients || !recipients.length) {
          return NextResponse.json({ error: 'Liste de destinataires requise pour le type personnalisé' }, { status: 400 });
        }
        emailList = recipients.filter((email: string) => email && email.includes('@'));
      } else {
        // Récupérer les membres depuis la base de données
        let users: any[] = [];
        
        if (recipientType === 'all') {
          users = await prisma.user.findMany({
            where: { 
              email: { 
                not: ''
              }
            },
            select: { email: true, firstName: true, lastName: true }
          });
        } else if (recipientType === 'active') {
          users = await prisma.user.findMany({
            where: { 
              email: { 
                not: ''
              },
              memberStatus: 'ACTIVE'
            },
            select: { email: true, firstName: true, lastName: true }
          });
        } else if (recipientType === 'admins') {
          users = await prisma.user.findMany({
            where: { 
              email: { 
                not: ''
              },
              role: { in: ['ADMIN', 'SYSTEM_ADMIN'] }
            },
            select: { email: true, firstName: true, lastName: true }
          });
        }

        emailList = users.map(user => user.email).filter(email => email);
      }

      if (emailList.length === 0) {
        return NextResponse.json({ error: 'Aucun destinataire trouvé' }, { status: 400 });
      }

      console.log(`📧 Envoi d'email en lot à ${emailList.length} destinataires...`);

      // Compteurs de résultats
      let successCount = 0;
      let failedCount = 0;
      const results: any[] = [];

      // Envoyer l'email à chaque destinataire
      for (const email of emailList) {
        try {
          // Utiliser le service amélioré d'abord
          let emailResult = await improvedEmailService.sendEmail({
            to: email,
            subject: `[AmiTS 2001 - INPHB] ${subject}`,
            html: improvedEmailService.generateTemplate(type, {
              title: subject,
              message: message,
              userName: 'Membre',
              priority: priority
            }).html,
            priority: priority
          });

          // Si échec, essayer avec le service standard
          if (!emailResult.success) {
            console.log(`⚠️ Échec service amélioré pour ${email}, tentative service standard...`);
            
            emailResult = await emailService.sendEmail({
              to: email,
              subject: `[AmiTS 2001 - INPHB] ${subject}`,
              html: emailService.generateTemplate(type, {
                title: subject,
                message: message,
                userName: 'Membre',
                priority: priority
              }).html,
              priority: priority
            });
          }

          if (emailResult.success) {
            successCount++;
            results.push({
              email,
              success: true,
              messageId: emailResult.messageId
            });
            console.log(`✅ Email envoyé à ${email}`);
          } else {
            failedCount++;
            results.push({
              email,
              success: false,
              error: emailResult.error
            });
            console.error(`❌ Échec envoi à ${email}:`, emailResult.error);
          }
        } catch (error: any) {
          failedCount++;
          results.push({
            email,
            success: false,
            error: error.message
          });
          console.error(`❌ Erreur envoi à ${email}:`, error.message);
        }

        // Pause courte entre les envois pour éviter la surcharge
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`📊 Résultats envoi en lot: ${successCount} succès, ${failedCount} échecs`);

      return NextResponse.json({
        success: true,
        message: `${successCount} email(s) envoyé(s) avec succès sur ${emailList.length}`,
        results: {
          total: emailList.length,
          success: successCount,
          failed: failedCount
        },
        details: results
      });

    } catch (dbError: any) {
      console.error('Erreur base de données:', dbError);
      return NextResponse.json({
        error: 'Erreur lors de la récupération des destinataires',
        details: dbError.message
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Erreur lors de l\'envoi d\'emails en lot:', error);
    
    return NextResponse.json(
      { error: 'Erreur lors de l\'envoi d\'emails en lot', details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

