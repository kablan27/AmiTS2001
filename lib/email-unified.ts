
// Service unifié qui utilise uniquement SMTP (Resend supprimé)
import { emailService } from './email';
import { improvedEmailService } from './email-improved';
// import { resendEmailService } from './email-resend'; // Service supprimé

interface EmailNotification {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
}

export class UnifiedEmailService {
  private services = {
    improved: improvedEmailService,
    standard: emailService
  };

  async sendEmail(notification: EmailNotification): Promise<{ success: boolean; messageId?: string; error?: string; service?: string }> {
    // Priorité des services : Improved SMTP > Standard SMTP (Resend supprimé)
    const serviceOrder: Array<{ name: string; service: any }> = [
      { name: 'improved', service: this.services.improved },
      { name: 'standard', service: this.services.standard }
    ];

    for (const { name, service } of serviceOrder) {
      if (service.configured) {
        try {
          console.log(`📧 Tentative d'envoi via ${name}...`);
          const result = await service.sendEmail(notification);
          
          if (result.success) {
            console.log(`✅ Email envoyé avec succès via ${name}`);
            return { ...result, service: name };
          } else {
            console.log(`❌ Échec avec ${name}:`, result.error);
          }
        } catch (error: any) {
          console.log(`❌ Erreur avec ${name}:`, error.message);
        }
      } else {
        console.log(`⚠️ Service ${name} non configuré`);
      }
    }

    return {
      success: false,
      error: 'Aucun service d\'email disponible ou tous ont échoué'
    };
  }

  async testAllServices(): Promise<{ 
    improved: { configured: boolean; working?: boolean; error?: string };
    standard: { configured: boolean; working?: boolean; error?: string };
  }> {
    const results: any = {};

    for (const [name, service] of Object.entries(this.services)) {
      results[name] = {
        configured: service.configured
      };

      if (service.configured && service.testConnection) {
        try {
          const test = await service.testConnection();
          results[name].working = test.success;
          if (!test.success) {
            results[name].error = test.error;
          }
        } catch (error: any) {
          results[name].working = false;
          results[name].error = error.message;
        }
      }
    }

    return results;
  }

  getStatus() {
    return {
      improved: this.services.improved.getStatus(),
      standard: this.services.standard.getStatus()
    };
  }

  generateTemplate(
    type: 'FINANCIAL' | 'EVENT' | 'DOCUMENT' | 'AID' | 'MEMBERSHIP' | 'REPORT' | 'SYSTEM',
    data: {
      title: string;
      message: string;
      userName: string;
      actionUrl?: string;
      priority?: 'HIGH' | 'MEDIUM' | 'LOW';
    }
  ) {
    // Utilise le template du service amélioré SMTP (Resend supprimé)
    if (this.services.improved.configured) {
      return this.services.improved.generateTemplate(type, data);
    }
    // Fallback sur le service standard
    return this.services.standard.generateTemplate(type, data);
  }
}

// Instance singleton du service unifié
export const unifiedEmailService = new UnifiedEmailService();
