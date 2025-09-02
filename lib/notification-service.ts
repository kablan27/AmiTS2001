
import { smsService } from './sms';
import { emailService } from './email';
import { improvedEmailService } from './email-improved';
// import { resendEmailService } from './email-resend'; // Service supprimé
import { NotificationPreferences, Notification, SMSNotification } from '@/types/notifications';

interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
}

interface NotificationPayload {
  title: string;
  message: string;
  type: 'FINANCIAL' | 'EVENT' | 'DOCUMENT' | 'AID' | 'MEMBERSHIP' | 'REPORT' | 'SYSTEM';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  relatedUser?: string;
  relatedModule?: string;
  actionUrl?: string;
}

export class NotificationService {
  
  async sendNotification(
    users: User | User[], 
    payload: NotificationPayload,
    preferences?: Partial<NotificationPreferences>
  ): Promise<{ 
    success: boolean; 
    results: {
      email: { success: number; failed: number; };
      app: { success: number; failed: number; };
      sms: { success: number; failed: number; };
    }
  }> {
    const userList = Array.isArray(users) ? users : [users];
    const results = {
      email: { success: 0, failed: 0 },
      app: { success: 0, failed: 0 },
      sms: { success: 0, failed: 0 }
    };

    // Configuration par défaut si aucune préférence n'est fournie
    const defaultPrefs = {
      email: true,
      app: true,
      sms: false, // SMS désactivé par défaut
      ...preferences
    };

    try {
      for (const user of userList) {
        // Récupérer les préférences de l'utilisateur (depuis la DB en production)
        const userPrefs = await this.getUserPreferences(user.id) || defaultPrefs;

        // Envoi par email
        if (userPrefs.email) {
          try {
            await this.sendEmailNotification(user, payload);
            results.email.success++;
          } catch (error) {
            console.error(`Erreur email pour ${user.email}:`, error);
            results.email.failed++;
          }
        }

        // Notification in-app
        if (userPrefs.app) {
          try {
            await this.saveInAppNotification(user, payload);
            results.app.success++;
          } catch (error) {
            console.error(`Erreur notification app pour ${user.id}:`, error);
            results.app.failed++;
          }
        }

        // Envoi par SMS
        if (userPrefs.sms && user.phone) {
          try {
            const smsNotification: SMSNotification = {
              to: user.phone,
              message: payload.message,
              type: payload.type,
              priority: payload.priority
            };
            
            const smsResult = await smsService.sendSMS(smsNotification);
            
            if (smsResult.success) {
              results.sms.success++;
            } else {
              results.sms.failed++;
              console.error(`Erreur SMS pour ${user.phone}:`, smsResult.error);
            }
          } catch (error) {
            console.error(`Erreur SMS pour ${user.phone}:`, error);
            results.sms.failed++;
          }
        }
      }

      return { success: true, results };

    } catch (error) {
      console.error('Erreur générale dans sendNotification:', error);
      return { success: false, results };
    }
  }

  private async sendEmailNotification(user: User, payload: NotificationPayload): Promise<void> {
    console.log(`🔧 Tentative d'envoi d'email à ${user.email}...`);
    
    // Service SMTP amélioré en priorité (Resend supprimé)
    try {
      if (improvedEmailService.configured) {
        // Générer le template email avec SMTP
        const template = improvedEmailService.generateTemplate(payload.type, {
          title: payload.title,
          message: payload.message,
          userName: `${user.firstName} ${user.lastName}`.trim() || 'Membre',
          actionUrl: payload.actionUrl,
          priority: payload.priority
        });

        // Envoyer l'email avec SMTP
        const result = await improvedEmailService.sendEmail({
          to: user.email,
          subject: template.subject,
          html: template.html,
          text: template.text,
          priority: payload.priority
        });

        if (result.success) {
          console.log(`✅ Email envoyé à ${user.email} via SMTP amélioré: ${payload.title} (ID: ${result.messageId})`);
          return;
        } else {
          console.log(`⚠️ Échec SMTP amélioré pour ${user.email}, tentative service standard...`);
          throw new Error(result.error || 'Échec SMTP amélioré');
        }
      } else {
        console.log(`⚠️ Service SMTP amélioré non configuré, tentative service standard...`);
        throw new Error('Service SMTP amélioré non configuré');
      }
    } catch (smtpError: any) {
      console.log(`⚠️ Service SMTP amélioré échoué pour ${user.email}: ${smtpError.message}`);
      
      // Fallback vers le service standard (SMTP)
      try {
        if (!improvedEmailService.configured) {
          throw new Error('Service amélioré non configuré');
        }

        // Générer le template email avec le service amélioré
        const template = improvedEmailService.generateTemplate(payload.type, {
          title: payload.title,
          message: payload.message,
          userName: `${user.firstName} ${user.lastName}`.trim() || 'Membre',
          actionUrl: payload.actionUrl,
          priority: payload.priority
        });

        // Envoyer l'email avec le service amélioré
        const result = await improvedEmailService.sendEmail({
          to: user.email,
          subject: template.subject,
          html: template.html,
          text: template.text,
          priority: payload.priority
        });

        if (result.success) {
          console.log(`✅ Email envoyé à ${user.email} via service amélioré (fallback): ${payload.title}`);
          return;
        } else {
          console.log(`⚠️ Échec service amélioré pour ${user.email}, tentative service standard...`);
          throw new Error(result.error || 'Échec service amélioré');
        }
      } catch (improvedError: any) {
        console.log(`⚠️ Service amélioré échoué pour ${user.email}: ${improvedError.message}`);
        
        // Fallback final vers le service standard
        try {
          if (!emailService.configured) {
            throw new Error('Aucun service email configuré');
          }

          // Générer le template email avec le service standard
          const standardTemplate = emailService.generateTemplate(payload.type, {
            title: payload.title,
            message: payload.message,
            userName: `${user.firstName} ${user.lastName}`.trim() || 'Membre',
            actionUrl: payload.actionUrl,
            priority: payload.priority
          });

          // Envoyer l'email avec le service standard
          const standardResult = await emailService.sendEmail({
            to: user.email,
            subject: standardTemplate.subject,
            html: standardTemplate.html,
            text: standardTemplate.text,
            priority: payload.priority
          });

          if (standardResult.success) {
            console.log(`✅ Email envoyé à ${user.email} via service standard (fallback final): ${payload.title}`);
            return;
          } else {
            throw new Error(standardResult.error || 'Erreur envoi email standard');
          }
        } catch (standardError: any) {
          console.error(`❌ Échec des services email pour ${user.email}:`, {
            smtp: smtpError.message,
            improved: improvedError.message,
            standard: standardError.message
          });
          throw new Error(`Échec complet envoi email: ${standardError.message}`);
        }
      }
    }
  }

  private async saveInAppNotification(user: User, payload: NotificationPayload): Promise<void> {
    // Sauvegarder en base de données pour les notifications in-app
    console.log(`📱 Notification app sauvée pour ${user.id}: ${payload.title}`);
    
    // Exemple avec Prisma
    /*
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: payload.title,
        message: payload.message,
        type: payload.type,
        priority: payload.priority,
        status: 'UNREAD',
        relatedUser: payload.relatedUser,
        relatedModule: payload.relatedModule,
        actionUrl: payload.actionUrl,
        createdAt: new Date()
      }
    });
    */
  }

  private async getUserPreferences(userId: string): Promise<NotificationPreferences | null> {
    // Récupérer depuis la base de données
    // En attendant, retourner des préférences par défaut
    return null;
  }



  // Méthodes utilitaires
  async sendFinancialNotification(users: User[], transaction: any) {
    return await this.sendNotification(users, {
      title: 'Nouvelle transaction financière',
      message: `Une transaction de ${transaction.amount} FCFA a été enregistrée.`,
      type: 'FINANCIAL',
      priority: 'MEDIUM',
      relatedModule: 'Treasury',
      actionUrl: '/dashboard/treasury'
    });
  }

  async sendEventReminder(users: User[], event: any) {
    return await this.sendNotification(users, {
      title: `Rappel: ${event.title}`,
      message: `L'événement "${event.title}" aura lieu le ${event.date}. N'oubliez pas !`,
      type: 'EVENT',
      priority: 'HIGH',
      relatedModule: 'Events',
      actionUrl: `/dashboard/events/${event.id}`
    });
  }

  async sendMemberValidationNotification(admins: User[], member: any) {
    return await this.sendNotification(admins, {
      title: 'Nouvelle demande d\'adhésion',
      message: `${member.firstName} ${member.lastName} souhaite rejoindre l'association.`,
      type: 'MEMBERSHIP',
      priority: 'MEDIUM',
      relatedModule: 'Members',
      actionUrl: '/dashboard/members'
    });
  }

  async sendSystemAlert(users: User[], alert: any) {
    return await this.sendNotification(users, {
      title: alert.title,
      message: alert.message,
      type: 'SYSTEM',
      priority: 'HIGH',
      relatedModule: 'System'
    });
  }
}

// Instance singleton
export const notificationService = new NotificationService();
