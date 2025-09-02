
import { SMSNotification } from '@/types/notifications';
import { Twilio } from 'twilio';

// Service SMS utilisant Twilio API
export class SMSService {
  private client: Twilio | null = null;
  private fromNumber: string = '';
  private isConfigured: boolean = false;

  constructor() {
    try {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '';

      console.log('🔍 Debug Twilio configuration:');
      console.log('TWILIO_ACCOUNT_SID:', accountSid ? `${accountSid.substring(0, 10)}...` : 'NON CONFIGURÉ');
      console.log('TWILIO_AUTH_TOKEN:', authToken ? 'CONFIGURÉ' : 'NON CONFIGURÉ');
      console.log('TWILIO_PHONE_NUMBER:', this.fromNumber || 'NON CONFIGURÉ');

      if (accountSid && authToken && this.fromNumber) {
        this.client = new Twilio(accountSid, authToken);
        this.isConfigured = true;
        console.log('✅ Service SMS Twilio configuré avec succès');
      } else {
        console.warn('⚠️ Configuration Twilio manquante. Variables requises: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER');
        console.log('Variables manquantes:', {
          accountSid: !accountSid,
          authToken: !authToken,
          phoneNumber: !this.fromNumber
        });
      }
    } catch (error) {
      console.error('❌ Erreur initialisation Twilio:', error);
      this.isConfigured = false;
    }
  }

  async sendSMS(notification: SMSNotification): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.isConfigured || !this.client) {
        return { 
          success: false, 
          error: 'Service SMS non configuré. Vérifiez les variables d\'environnement Twilio.' 
        };
      }

      // Validation du numéro de téléphone
      const cleanPhoneNumber = this.formatPhoneNumber(notification.to);
      if (!this.isValidPhoneNumber(cleanPhoneNumber)) {
        return { success: false, error: 'Numéro de téléphone invalide' };
      }

      // Formatage du message pour SMS (160 caractères max pour un SMS simple)
      const formattedMessage = this.formatSMSMessage(notification.message, notification.type);

      // Envoi via Twilio
      const message = await this.client.messages.create({
        body: formattedMessage,
        from: this.fromNumber,
        to: cleanPhoneNumber,
        // Optionnel : définir la priorité pour les messages urgents
        ...(notification.priority === 'HIGH' && {
          provideFeedback: true,
          maxPrice: 0.10 // Prix max en USD pour garantir la livraison
        })
      });

      return { 
        success: true, 
        messageId: message.sid 
      };

    } catch (error: any) {
      console.error('Erreur envoi SMS Twilio:', error);
      
      // Gestion des erreurs spécifiques Twilio
      let errorMessage = 'Erreur inconnue';
      
      if (error.code) {
        switch (error.code) {
          case 21211:
            errorMessage = 'Numéro de téléphone invalide';
            break;
          case 21408:
            errorMessage = 'Vous ne pouvez pas envoyer de SMS à ce numéro';
            break;
          case 21614:
            errorMessage = 'Numéro de téléphone invalide pour votre pays';
            break;
          case 21610:
            errorMessage = 'Message bloqué par le filtre anti-spam';
            break;
          default:
            errorMessage = `Erreur Twilio (${error.code}): ${error.message}`;
        }
      } else {
        errorMessage = error.message || 'Erreur inconnue';
      }
      
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  }

  private formatPhoneNumber(phone: string): string {
    // Nettoyer le numéro (supprimer espaces, tirets)
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    // Si le numéro commence par 0 (format local ivoirien), le convertir en format international
    if (cleaned.startsWith('0')) {
      cleaned = '+225' + cleaned.substring(1);
    }
    
    // Si ce n'est pas déjà en format international, ajouter le préfixe +225
    if (!cleaned.startsWith('+')) {
      if (cleaned.startsWith('225')) {
        cleaned = '+' + cleaned;
      } else {
        cleaned = '+225' + cleaned;
      }
    }
    
    return cleaned;
  }

  private isValidPhoneNumber(phone: string): boolean {
    // Validation pour numéros ivoiriens en format international
    // Format attendu: +225XXXXXXXX (8-10 chiffres après +225)
    const phoneRegex = /^\+225[0-9]{8,10}$/;
    return phoneRegex.test(phone);
  }

  private formatSMSMessage(message: string, type: string): string {
    const prefix = this.getTypePrefix(type);
    const maxLength = 160 - prefix.length - 3; // -3 pour "..."
    
    let formatted = message;
    if (formatted.length > maxLength) {
      formatted = formatted.substring(0, maxLength) + '...';
    }
    
    return `${prefix}${formatted}`;
  }

  private getTypePrefix(type: string): string {
    const prefixes = {
      'FINANCIAL': '[AMITS-Finance] ',
      'EVENT': '[AMITS-Event] ',
      'DOCUMENT': '[AMITS-Doc] ',
      'AID': '[AMITS-Aide] ',
      'MEMBERSHIP': '[AMITS-Membre] ',
      'REPORT': '[AMITS-Rapport] ',
      'SYSTEM': '[AMITS-System] '
    };
    return prefixes[type as keyof typeof prefixes] || '[AMITS] ';
  }

  // Getter pour vérifier si le service est configuré
  public get configured(): boolean {
    return this.isConfigured;
  }

  // Getter pour obtenir des informations de statut
  public getStatus() {
    return {
      configured: this.isConfigured,
      provider: 'Twilio',
      fromNumber: this.fromNumber ? `${this.fromNumber.substring(0, 6)}***` : 'Non configuré'
    };
  }

  // Méthode pour envoyer des SMS en lot
  async sendBulkSMS(notifications: SMSNotification[]): Promise<{ 
    success: number; 
    failed: number; 
    results: Array<{ to: string; success: boolean; error?: string; messageId?: string }> 
  }> {
    const results = await Promise.all(
      notifications.map(async (notification) => ({
        to: notification.to,
        ...(await this.sendSMS(notification))
      }))
    );

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.length - successCount;

    return {
      success: successCount,
      failed: failedCount,
      results
    };
  }
}

// Instance singleton
export const smsService = new SMSService();
