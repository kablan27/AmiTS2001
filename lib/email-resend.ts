
// Service Resend supprimé car il ne fonctionne pas - utiliser uniquement SMTP
// import { Resend } from 'resend';

interface EmailNotification {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export class ResendEmailService {
  private resend: any = null;
  private isConfigured: boolean = false;
  private fromEmail: string = '';
  private fromName: string = '';

  constructor() {
    // Service Resend désactivé
    console.log('⚠️ Service Resend désactivé - utiliser uniquement SMTP');
    this.isConfigured = false;
    this.fromEmail = process.env.FROM_EMAIL || 'amits2001-inphb@amits-ci.org';
    this.fromName = process.env.FROM_NAME || 'AmiTS 2001 - INPHB';
  }

  async sendEmail(notification: EmailNotification): Promise<{ success: boolean; messageId?: string; error?: string }> {
    // Service Resend désactivé
    return { 
      success: false, 
      error: 'Service Resend désactivé - utilisez uniquement SMTP' 
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private getPriorityHeader(priority?: 'HIGH' | 'MEDIUM' | 'LOW'): string {
    switch (priority) {
      case 'HIGH': return '1 (High)';
      case 'LOW': return '5 (Low)';
      default: return '3 (Normal)';
    }
  }

  private htmlToText(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  public get configured(): boolean {
    return false; // Service Resend désactivé
  }

  public getStatus() {
    return {
      configured: false,
      provider: 'Resend Email Service (DÉSACTIVÉ)',
      fromEmail: this.fromEmail,
      fromName: this.fromName,
      status: 'Service désactivé - utilisez SMTP'
    };
  }

  // Test simple de la configuration
  async testConnection(): Promise<{ success: boolean; error?: string; method?: string }> {
    // Service Resend désactivé
    return { 
      success: false, 
      error: 'Service Resend désactivé - utilisez uniquement SMTP' 
    };
  }

  // Templates d'email identiques aux autres services
  generateTemplate(
    type: 'FINANCIAL' | 'EVENT' | 'DOCUMENT' | 'AID' | 'MEMBERSHIP' | 'REPORT' | 'SYSTEM',
    data: {
      title: string;
      message: string;
      userName: string;
      actionUrl?: string;
      priority?: 'HIGH' | 'MEDIUM' | 'LOW';
    }
  ): EmailTemplate {
    const typeInfo = {
      'FINANCIAL': { emoji: '💰', color: '#059669', label: 'Finance' },
      'EVENT': { emoji: '📅', color: '#2563eb', label: 'Événement' },
      'DOCUMENT': { emoji: '📄', color: '#7c3aed', label: 'Document' },
      'AID': { emoji: '🤝', color: '#ea580c', label: 'Aide' },
      'MEMBERSHIP': { emoji: '👥', color: '#db2777', label: 'Membre' },
      'REPORT': { emoji: '📊', color: '#4f46e5', label: 'Rapport' },
      'SYSTEM': { emoji: '⚙️', color: '#dc2626', label: 'Système' }
    };

    const info = typeInfo[type];
    const priorityColor = data.priority === 'HIGH' ? '#dc2626' : data.priority === 'LOW' ? '#16a34a' : '#f59e0b';

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${data.title}</title>
        <style>
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
            background-color: #f4f4f4;
          }
          .container { 
            max-width: 600px; 
            margin: 20px auto; 
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background: linear-gradient(135deg, #2563eb, #1d4ed8); 
            color: white; 
            padding: 30px 20px; 
            text-align: center; 
          }
          .header h1 { 
            margin: 0; 
            font-size: 24px; 
            font-weight: bold; 
          }
          .header p { 
            margin: 5px 0 0 0; 
            opacity: 0.9; 
            font-size: 14px; 
          }
          .content { 
            padding: 30px 20px; 
            background: #fafafa; 
            border-left: 4px solid ${priorityColor};
          }
          .notification-header {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
            padding: 15px;
            background: white;
            border-radius: 6px;
            border-left: 4px solid ${info.color};
          }
          .notification-icon {
            font-size: 24px;
            margin-right: 15px;
          }
          .notification-info h2 {
            margin: 0;
            color: ${info.color};
            font-size: 18px;
          }
          .notification-info p {
            margin: 5px 0 0 0;
            color: #666;
            font-size: 12px;
          }
          .message-content {
            background: white;
            padding: 20px;
            border-radius: 6px;
            margin-bottom: 20px;
          }
          .message-content p {
            margin: 0;
            font-size: 16px;
            line-height: 1.6;
          }
          .action-button {
            display: inline-block;
            background: ${info.color};
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            margin-top: 20px;
            transition: background-color 0.3s;
          }
          .action-button:hover {
            filter: brightness(0.9);
          }
          .footer { 
            padding: 20px; 
            text-align: center; 
            color: #666; 
            font-size: 12px; 
            background: #f9f9f9;
            border-top: 1px solid #eee;
          }
          .priority-badge {
            display: inline-block;
            background: ${priorityColor};
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            margin-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AmiTS 2001 - INPHB - INPHB</h1>
            <p>Association des Membres de l'ISTS</p>
          </div>
          
          <div class="content">
            <div class="notification-header">
              <div class="notification-icon">${info.emoji}</div>
              <div class="notification-info">
                <h2>${info.label}</h2>
                <p>Nouvelle notification
                  ${data.priority ? `<span class="priority-badge">Priorité ${data.priority === 'HIGH' ? 'Haute' : data.priority === 'LOW' ? 'Basse' : 'Moyenne'}</span>` : ''}
                </p>
              </div>
            </div>

            <div class="message-content">
              <h3>${data.title}</h3>
              <p>Bonjour ${data.userName},</p>
              <p>${data.message}</p>
            </div>
            
            ${data.actionUrl ? `
              <div style="text-align: center;">
                <a href="${data.actionUrl}" class="action-button">
                  Voir les détails
                </a>
              </div>
            ` : ''}
          </div>
          
          <div class="footer">
            <p><strong>Ceci est un message automatique</strong> de l'application AmiTS 2001 - INPHB.</p>
            <p>Pour modifier vos préférences de notification, connectez-vous à votre compte.</p>
            <p style="margin-top: 15px; color: #999;">
              AmiTS 2001 - INPHB - Association des Membres de l'Institut Supérieur des Télécommunications<br>
              Institut National Polytechnique Houphouët-Boigny (INPHB)
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      AmiTS 2001 - INPHB - ${info.label}
      
      ${data.title}
      
      Bonjour ${data.userName},
      
      ${data.message}
      
      ${data.actionUrl ? `Lien: ${data.actionUrl}` : ''}
      
      ---
      Ceci est un message automatique de l'application AmiTS 2001 - INPHB.
      Pour modifier vos préférences, connectez-vous à votre compte.
    `;

    return {
      subject: `[AmiTS 2001 - INPHB] ${data.title}`,
      html,
      text
    };
  }

  // Envoi en lot
  async sendBulkEmail(notifications: EmailNotification[]): Promise<{ 
    success: number; 
    failed: number; 
    results: Array<{ to: string; success: boolean; error?: string; messageId?: string }> 
  }> {
    // Service Resend désactivé
    const results = notifications.flatMap(notification => {
      const recipients = Array.isArray(notification.to) ? notification.to : [notification.to];
      return recipients.map(to => ({
        to,
        success: false,
        error: 'Service Resend désactivé - utilisez uniquement SMTP'
      }));
    });

    return {
      success: 0,
      failed: results.length,
      results
    };
  }
}

// Instance singleton
export const resendEmailService = new ResendEmailService();
