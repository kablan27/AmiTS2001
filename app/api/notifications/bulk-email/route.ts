
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { emailService } from '@/lib/email';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { 
      recipients, 
      subject, 
      message, 
      type = 'SYSTEM', 
      priority = 'MEDIUM',
      recipientType = 'all' // 'all', 'active', 'admins', 'custom'
    } = await request.json();

    if (!subject || !message) {
      return NextResponse.json({ error: 'Sujet et message requis' }, { status: 400 });
    }

    if (!emailService.configured) {
      return NextResponse.json({ 
        error: 'Configuration Email incomplète'
      }, { status: 400 });
    }

    let targetUsers: any[] = [];

    // Déterminer les destinataires
    if (recipientType === 'custom' && recipients) {
      // Destinataires personnalisés
      targetUsers = recipients.map((email: string, index: number) => ({
        id: index,
        email: email,
        firstName: 'Destinataire',
        lastName: ''
      }));
    } else {
      // Récupérer les utilisateurs depuis la base de données
      let whereClause: any = {};

      switch (recipientType) {
        case 'active':
          whereClause = { isValidMember: true };
          break;
        case 'admins':
          whereClause = { 
            OR: [
              { isSystemAdmin: true },
              { role: 'ADMIN' }
            ]
          };
          break;
        default: // 'all'
          whereClause = {};
      }

      targetUsers = await prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      });
    }

    if (targetUsers.length === 0) {
      return NextResponse.json({ error: 'Aucun destinataire trouvé' }, { status: 400 });
    }

    // Préparer les emails
    const emailNotifications = targetUsers.map(user => {
      const template = emailService.generateTemplate(type, {
        title: subject,
        message: message,
        userName: `${user.firstName} ${user.lastName}`.trim() || 'Membre',
        priority: priority
      });

      return {
        to: user.email,
        subject: template.subject,
        html: template.html,
        text: template.text,
        priority: priority
      };
    });

    // Envoi en lot
    const result = await emailService.sendBulkEmail(emailNotifications);

    return NextResponse.json({
      success: true,
      totalSent: result.success,
      totalFailed: result.failed,
      totalRecipients: targetUsers.length,
      message: `${result.success} emails envoyés avec succès, ${result.failed} échecs`
    });

  } catch (error: any) {
    console.error('Erreur lors de l\'envoi d\'emails en lot:', error);
    
    return NextResponse.json(
      { error: 'Erreur lors de l\'envoi des emails' },
      { status: 500 }
    );
  }
}
