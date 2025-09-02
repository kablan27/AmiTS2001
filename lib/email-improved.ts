

import nodemailer, { Transporter } from 'nodemailer';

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

export class ImprovedEmailService {
  private transporter: Transporter | null = null;
  private isConfigured: boolean = false;
  private fromEmail: string = '';
  private fromName: string = '';
  private currentConfig: string = '';
  private altConfigs: any[] = [];

  constructor() {
    try {
      // Variables d'environnement avec nettoyage des espaces
      const host = (process.env.HOSTINGER_SMTP_HOST || process.env.EMAIL_HOST || '').trim();
      const port = parseInt((process.env.HOSTINGER_SMTP_PORT || process.env.EMAIL_PORT || '587').trim());
      const user = (process.env.HOSTINGER_EMAIL_USER || process.env.EMAIL_USER || '').trim();
      const pass = (process.env.HOSTINGER_EMAIL_PASS || process.env.EMAIL_PASS || '').trim();
      this.fromEmail = (process.env.HOSTINGER_FROM_EMAIL || process.env.FROM_EMAIL || user || '').trim();
      this.fromName = (process.env.HOSTINGER_FROM_NAME || process.env.FROM_NAME || 'AmiTS 2001 - INPHB').trim();

      console.log('🔍 Debug Email configuration améliorée:');
      console.log('EMAIL_HOST:', host || 'NON CONFIGURÉ');
      console.log('EMAIL_PORT:', port);
      console.log('EMAIL_USER:', user || 'NON CONFIGURÉ');
      console.log('EMAIL_USER_LENGTH:', user ? user.length : 0);
      console.log('EMAIL_PASS_LENGTH:', pass ? pass.length : 0);
      console.log('FROM_EMAIL:', this.fromEmail || 'NON CONFIGURÉ');
      console.log('FROM_NAME:', this.fromName);

      if (host && user && pass) {
        // Configurations multiples pour Hostinger SMTP - testées dans l'ordre de préférence
        const configs = [
          // Configuration 1: STARTTLS port 587 avec authentification forte
          {
            name: 'STARTTLS-587-STRONG',
            config: {
              host: host,
              port: 587,
              secure: false,
              auth: {
                user: user,
                pass: pass,
              },
              tls: {
                ciphers: 'SSLv3',
                rejectUnauthorized: false,
                servername: host
              },
              requireTLS: true,
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 10000
            }
          },
          // Configuration 2: SSL/TLS port 465 (sécurisé)
          {
            name: 'SSL-465',
            config: {
              host: host,
              port: 465,
              secure: true,
              auth: {
                user: user,
                pass: pass,
              },
              tls: {
                rejectUnauthorized: false,
                servername: host
              },
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 10000
            }
          },
          // Configuration 3: STARTTLS port 587 simple
          {
            name: 'STARTTLS-587-SIMPLE',
            config: {
              host: host,
              port: 587,
              secure: false,
              auth: {
                user: user,
                pass: pass,
              },
              tls: {
                rejectUnauthorized: false
              },
              authMethod: 'PLAIN'
            }
          },
          // Configuration 4: Port 2525 (alternative pour certains hébergeurs)
          {
            name: 'STARTTLS-2525',
            config: {
              host: host,
              port: 2525,
              secure: false,
              auth: {
                user: user,
                pass: pass,
              },
              tls: {
                rejectUnauthorized: false
              }
            }
          }
        ];

        // Essayer la première configuration
        console.log(`📧 Tentative configuration ${configs[0].name}...`);
        this.transporter = nodemailer.createTransport(configs[0].config);
        this.currentConfig = configs[0].name;
        
        // Sauvegarder les configurations alternatives
        this.altConfigs = configs.slice(1);
        
        this.isConfigured = true;
        console.log('✅ Service Email amélioré configuré avec succès');
      } else {
        console.warn('⚠️ Configuration Email manquante. Variables requises: EMAIL_HOST, EMAIL_USER, EMAIL_PASS');
        console.log('Variables manquantes:', {
          host: !host,
          user: !user,
          pass: !pass
        });
      }
    } catch (error) {
      console.error('❌ Erreur initialisation Email amélioré:', error);
      this.isConfigured = false;
    }
  }

  async sendEmail(notification: EmailNotification): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.isConfigured || !this.transporter) {
        return { 
          success: false, 
          error: 'Service Email non configuré. Vérifiez les variables d\'environnement.' 
        };
      }

      // Validation des adresses email
      const recipients = Array.isArray(notification.to) ? notification.to : [notification.to];
      const validEmails = recipients.filter(email => this.isValidEmail(email));
      
      if (validEmails.length === 0) {
        return { success: false, error: 'Aucune adresse email valide' };
      }

      // Configuration de l'email
      const mailOptions = {
        from: `${this.fromName} <${this.fromEmail}>`,
        to: validEmails.join(', '),
        subject: notification.subject,
        html: notification.html,
        text: notification.text || this.htmlToText(notification.html),
        priority: this.getPriority(notification.priority),
        headers: {
          'X-Mailer': 'AmiTS 2001 - INPHB Application',
          'X-Priority': this.getPriorityHeader(notification.priority),
        }
      };

      try {
        // Tentative d'envoi avec la configuration actuelle
        const result = await this.transporter.sendMail(mailOptions);
        console.log(`✅ Email envoyé avec succès via ${this.currentConfig}:`, result.messageId);
        
        return { 
          success: true, 
          messageId: result.messageId 
        };

      } catch (primaryError: any) {
        console.log(`⚠️ Échec avec ${this.currentConfig}:`, primaryError.message);
        
        // Si échec d'authentification, essayer les configurations alternatives
        if (primaryError.code === 'EAUTH' || primaryError.responseCode === 535) {
          console.log('🔄 Essai des configurations alternatives...');
          
          for (const altConfig of this.altConfigs) {
            try {
              console.log(`🔄 Tentative ${altConfig.name}...`);
              const altTransporter = nodemailer.createTransport(altConfig.config);
              
              // Test rapide de connexion
              await altTransporter.verify();
              
              // Si la vérification réussit, essayer l'envoi
              const result = await altTransporter.sendMail(mailOptions);
              
              // Succès ! Remplacer le transporteur principal
              this.transporter = altTransporter;
              this.currentConfig = altConfig.name;
              
              console.log(`✅ Succès avec configuration alternative ${altConfig.name}:`, result.messageId);
              
              return { 
                success: true, 
                messageId: result.messageId 
              };
              
            } catch (altError: any) {
              console.log(`⚠️ Échec ${altConfig.name}:`, altError.message);
              continue;
            }
          }
        }
        
        // Si toutes les configurations échouent, retourner l'erreur originale
        throw primaryError;
      }

    } catch (error: any) {
      console.error('Erreur envoi Email amélioré:', error);
      
      let errorMessage = 'Erreur inconnue';
      
      if (error.code) {
        switch (error.code) {
          case 'EAUTH':
            errorMessage = `Erreur d'authentification email - Vérifiez vos identifiants SMTP (Code: ${error.responseCode || 'EAUTH'})`;
            break;
          case 'ECONNECTION':
            errorMessage = 'Impossible de se connecter au serveur SMTP';
            break;
          case 'ETIMEDOUT':
            errorMessage = 'Timeout de connexion au serveur SMTP';
            break;
          case 'EENVELOPE':
            errorMessage = 'Erreur dans l\'adresse de l\'expéditeur ou du destinataire';
            break;
          default:
            errorMessage = `Erreur SMTP (${error.code}): ${error.message}`;
        }
      } else if (error.responseCode) {
        switch (error.responseCode) {
          case 535:
            errorMessage = 'Erreur d\'authentification (535) - Vérifiez que l\'adresse email existe dans votre panneau Hostinger et que le mot de passe est correct';
            break;
          case 550:
            errorMessage = 'Adresse email rejetée par le serveur (550)';
            break;
          case 552:
            errorMessage = 'Boîte mail pleine (552)';
            break;
          case 554:
            errorMessage = 'Transaction échouée (554) - Email rejeté';
            break;
          default:
            errorMessage = `Erreur SMTP (${error.responseCode}): ${error.message}`;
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

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private getPriority(priority?: 'HIGH' | 'MEDIUM' | 'LOW'): 'high' | 'normal' | 'low' {
    switch (priority) {
      case 'HIGH': return 'high';
      case 'LOW': return 'low';
      default: return 'normal';
    }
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
    return this.isConfigured;
  }

  public getStatus() {
    return {
      configured: this.isConfigured,
      provider: 'Hostinger SMTP (Amélioré)',
      currentConfig: this.currentConfig,
      fromEmail: this.fromEmail ? `${this.fromEmail.split('@')[0]}@***` : 'Non configuré',
      fromName: this.fromName,
      alternativeConfigs: this.altConfigs.length
    };
  }

  // Méthode de test de connexion améliorée
  async testConnection(): Promise<{ success: boolean; error?: string; method?: string }> {
    try {
      if (!this.isConfigured || !this.transporter) {
        return { success: false, error: 'Service non configuré' };
      }

      // Test de la configuration principale
      try {
        await this.transporter.verify();
        return { success: true, method: `Configuration principale (${this.currentConfig})` };
      } catch (primaryError: any) {
        console.log(`⚠️ Échec configuration principale ${this.currentConfig}:`, primaryError.message);
        
        // Essayer les configurations alternatives
        for (const altConfig of this.altConfigs) {
          try {
            console.log(`🔄 Test configuration alternative ${altConfig.name}...`);
            
            const altTransporter = nodemailer.createTransport(altConfig.config);
            await altTransporter.verify();
            
            // Si ça fonctionne, remplacer le transporteur principal
            this.transporter = altTransporter;
            this.currentConfig = altConfig.name;
            
            console.log(`✅ Configuration alternative ${altConfig.name} fonctionne !`);
            
            return { 
              success: true, 
              method: `Configuration alternative (${altConfig.name})` 
            };
            
          } catch (altError: any) {
            console.log(`⚠️ Échec configuration alternative ${altConfig.name}:`, altError.message);
          }
        }

        // Si toutes les configurations échouent
        let errorMessage = primaryError.message || 'Erreur de connexion';
        
        if (primaryError.code === 'EAUTH' || primaryError.responseCode === 535) {
          errorMessage = `Erreur d'authentification (${primaryError.responseCode || 'EAUTH'}) - Vérifiez que l'adresse email existe dans votre panneau Hostinger et que le mot de passe est correct`;
        }
        
        return { 
          success: false, 
          error: errorMessage
        };
      }
    } catch (error: any) {
      console.error('Erreur générale test connexion email amélioré:', error);
      return { 
        success: false, 
        error: error.message || 'Erreur de connexion générale' 
      };
    }
  }

  // Templates d'email prédéfinis (identiques à la version originale)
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
            <div style="text-align: center; margin-bottom: 20px;">
              <img src="${process.env.NEXTAUTH_URL}/images/logo-amits.png" alt="Logo AmiTS" style="height: 60px; width: auto; margin-bottom: 10px;" />
            </div>
            <h1>AmiTS 2001 - INPHB</h1>
            <p>AMICALE DES TECHNICIENS SUPERIEURS DE LA PROMOTION 2001 DE L'INP-HB DE YAMOUSSOUKRO</p>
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
              AmiTS 2001 - INPHB - AMICALE DES TECHNICIENS SUPERIEURS DE LA PROMOTION 2001 DE L'INP-HB DE YAMOUSSOUKRO<br>
              Institut National Polytechnique Félix Houphouët-Boigny (INP-HB)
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
      
      AmiTS 2001 - INPHB - AMICALE DES TECHNICIENS SUPERIEURS DE LA PROMOTION 2001 DE L'INP-HB DE YAMOUSSOUKRO
    `;

    return {
      subject: `[AmiTS 2001 - INPHB] ${data.title}`,
      html,
      text
    };
  }

  // Méthode pour envoyer des emails en lot
  async sendBulkEmail(notifications: EmailNotification[]): Promise<{ 
    success: number; 
    failed: number; 
    results: Array<{ to: string; success: boolean; error?: string; messageId?: string }> 
  }> {
    const results = await Promise.all(
      notifications.map(async (notification) => {
        const recipients = Array.isArray(notification.to) ? notification.to : [notification.to];
        const result = await this.sendEmail(notification);
        
        return recipients.map(to => ({
          to,
          success: result.success,
          error: result.error,
          messageId: result.messageId
        }));
      })
    );

    const flatResults = results.flat();
    const successCount = flatResults.filter(r => r.success).length;
    const failedCount = flatResults.length - successCount;

    return {
      success: successCount,
      failed: failedCount,
      results: flatResults
    };
  }
}

// Instance singleton du service amélioré
export const improvedEmailService = new ImprovedEmailService();
