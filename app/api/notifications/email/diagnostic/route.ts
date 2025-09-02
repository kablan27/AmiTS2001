

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { emailService } from '@/lib/email';
import { improvedEmailService } from '@/lib/email-improved';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.role || session.user.role !== 'SYSTEM_ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    console.log('🔍 Début du diagnostic SMTP avancé...');

    const diagnostics = [];

    // 1. Vérification des variables d'environnement
    const envVars = {
      EMAIL_HOST: process.env.EMAIL_HOST,
      EMAIL_PORT: process.env.EMAIL_PORT,
      EMAIL_SECURE: process.env.EMAIL_SECURE,
      EMAIL_USER: process.env.EMAIL_USER,
      EMAIL_PASS: process.env.EMAIL_PASS ? '***' : undefined,
      FROM_EMAIL: process.env.FROM_EMAIL,
      FROM_NAME: process.env.FROM_NAME
    };

    diagnostics.push({
      test: 'Variables d\'environnement',
      status: envVars.EMAIL_HOST && envVars.EMAIL_USER && process.env.EMAIL_PASS ? 'SUCCÈS' : 'ÉCHEC',
      details: envVars,
      message: envVars.EMAIL_HOST && envVars.EMAIL_USER && process.env.EMAIL_PASS 
        ? 'Toutes les variables requises sont présentes'
        : 'Variables manquantes: ' + Object.entries(envVars).filter(([k, v]) => !v).map(([k]) => k).join(', ')
    });

    // 2. Test de connexion Hostinger - configurations étendues et solutions
    const host = process.env.EMAIL_HOST || '';
    const user = process.env.EMAIL_USER || '';
    const pass = process.env.EMAIL_PASS || '';

    if (host && user && pass) {
      const configs = [
        {
          name: 'Hostinger SSL Port 465 (Recommandé)',
          config: {
            host: host,
            port: 465,
            secure: true,
            auth: { user, pass },
            tls: { 
              rejectUnauthorized: false,
              ciphers: 'SSLv3'
            },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 10000,
            debug: false
          }
        },
        {
          name: 'Hostinger STARTTLS Port 587',
          config: {
            host: host,
            port: 587,
            secure: false,
            requireTLS: true,
            auth: { user, pass },
            tls: { 
              rejectUnauthorized: false,
              starttls: true
            },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 10000
          }
        },
        {
          name: 'Hostinger Port 2525 (Alternative)',
          config: {
            host: host,
            port: 2525,
            secure: false,
            auth: { user, pass },
            tls: { rejectUnauthorized: false },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 10000
          }
        },
        {
          name: 'Hostinger SSL Port 465 (Mode compatibilité)',
          config: {
            host: host,
            port: 465,
            secure: true,
            auth: { user, pass },
            tls: { 
              rejectUnauthorized: false,
              secureProtocol: 'TLSv1_2_method'
            },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 15000,
            pool: true
          }
        }
      ];

      let authTestPassed = false;
      let bestConfig = null;

      for (const configTest of configs) {
        try {
          console.log(`🔍 Test de ${configTest.name}...`);
          const transporter = nodemailer.createTransport(configTest.config);
          
          // Test de vérification avec timeout plus long
          const verifyPromise = transporter.verify();
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout de vérification')), 15000)
          );
          
          await Promise.race([verifyPromise, timeoutPromise]);
          
          authTestPassed = true;
          bestConfig = configTest;
          
          diagnostics.push({
            test: configTest.name,
            status: 'SUCCÈS',
            message: '✅ Connexion et authentification réussies',
            config: {
              host: configTest.config.host,
              port: configTest.config.port,
              secure: configTest.config.secure
            }
          });

          // Si on a trouvé une config qui fonctionne, on s'arrête
          break;
          
        } catch (error: any) {
          let errorMsg = error.message;
          let solutions: string[] = [];
          
          if (error.code === 'EAUTH' || error.responseCode === 535) {
            errorMsg = `❌ Erreur d'authentification (${error.responseCode || 'EAUTH'})`;
            solutions = [
              '🔍 Vérifiez que l\'email existe dans votre panneau Hostinger',
              '🔑 Vérifiez que le mot de passe est correct (pas de faute de frappe)',
              '🔐 Désactivez l\'authentification à 2 facteurs si activée',
              '📧 Testez les identifiants avec un client email (Outlook/Thunderbird)',
              '🌐 Vérifiez que le domaine est bien hébergé chez Hostinger',
              '⚙️ Assurez-vous que l\'email est configuré pour le SMTP sortant',
              '🔄 Essayez de réinitialiser le mot de passe de l\'email'
            ];
          } else if (error.code === 'ECONNECTION' || error.code === 'ENOTFOUND') {
            errorMsg = '🌐 Impossible de se connecter au serveur SMTP';
            solutions = [
              '📶 Vérifiez votre connexion Internet',
              '🖥️ Vérifiez que le serveur SMTP est correct: smtp.hostinger.com',
              '🔢 Essayez un autre port (587 ou 2525)',
              '🛡️ Vérifiez les paramètres de pare-feu'
            ];
          } else if (error.code === 'ETIMEDOUT' || error.message.includes('Timeout')) {
            errorMsg = '⏱️ Timeout de connexion';
            solutions = [
              '🛡️ Vérifiez votre pare-feu/antivirus',
              '🔢 Essayez un autre port',
              '📞 Contactez votre hébergeur si le problème persiste',
              '🌐 Testez depuis un autre réseau'
            ];
          } else if (error.code === 'EENVELOPE' || error.responseCode === 550) {
            errorMsg = '📧 Adresse email rejetée par le serveur';
            solutions = [
              '✅ Vérifiez que l\'adresse email expéditrice existe',
              '🌐 Vérifiez la configuration DNS du domaine',
              '📞 Contactez le support Hostinger'
            ];
          }

          diagnostics.push({
            test: configTest.name,
            status: 'ÉCHEC',
            message: errorMsg,
            errorCode: error.code || error.responseCode,
            solutions,
            config: {
              host: configTest.config.host,
              port: configTest.config.port,
              secure: configTest.config.secure
            }
          });
        }
      }

      // Test spécial pour les identifiants
      if (!authTestPassed) {
        diagnostics.push({
          test: '🔐 Analyse des identifiants',
          status: 'INFO',
          message: 'Analyse détaillée des paramètres de connexion',
          details: {
            email: user,
            emailFormat: user.includes('@') && user.includes('.') ? '✅ Format valide' : '❌ Format invalide',
            emailDomain: user.split('@')[1] || 'N/A',
            domainHostinger: user.includes('hostinger') ? '⚠️ Email Hostinger générique' : '✅ Domaine personnalisé',
            passwordLength: pass.length > 0 ? `✅ ${pass.length} caractères` : '❌ Vide',
            hostValid: host === 'smtp.hostinger.com' ? '✅ Serveur correct' : '❌ Serveur incorrect',
            specialCharacters: /[^a-zA-Z0-9@.-]/.test(pass) ? '⚠️ Caractères spéciaux détectés' : '✅ Pas de caractères problématiques'
          },
          recommendations: [
            '1. L\'email doit être créé dans votre panneau de contrôle Hostinger',
            '2. Utilisez l\'email complet comme nom d\'utilisateur',
            '3. Le mot de passe doit être exactement celui défini dans Hostinger',
            '4. Évitez les caractères spéciaux complexes dans le mot de passe',
            '5. Testez d\'abord avec un client email (Thunderbird, Outlook) pour valider les identifiants'
          ]
        });
      }

      // Test de configuration recommandée
      if (bestConfig) {
        diagnostics.push({
          test: '🎯 Configuration recommandée',
          status: 'SUCCÈS',
          message: `Utilisez la configuration: ${bestConfig.name}`,
          recommendedEnvVars: {
            EMAIL_HOST: 'smtp.hostinger.com',
            EMAIL_PORT: bestConfig.config.port.toString(),
            EMAIL_SECURE: bestConfig.config.secure.toString(),
            EMAIL_USER: user,
            EMAIL_PASS: '[VOTRE_MOT_DE_PASSE]',
            FROM_EMAIL: user,
            FROM_NAME: 'Bureau Exécutif AmiTS2001'
          }
        });
      }
    }

    // 3. Test des services email intégrés
    try {
      const emailServiceTest = await emailService.testConnection();
      diagnostics.push({
        test: 'Service Email Standard',
        status: emailServiceTest.success ? 'SUCCÈS' : 'ÉCHEC',
        message: emailServiceTest.success ? emailServiceTest.method : emailServiceTest.error,
        service: 'emailService'
      });
    } catch (error: any) {
      diagnostics.push({
        test: 'Service Email Standard',
        status: 'ERREUR',
        message: `Erreur lors du test: ${error.message}`,
        service: 'emailService'
      });
    }

    try {
      const improvedServiceTest = await improvedEmailService.testConnection();
      diagnostics.push({
        test: 'Service Email Amélioré',
        status: improvedServiceTest.success ? 'SUCCÈS' : 'ÉCHEC',
        message: improvedServiceTest.success ? improvedServiceTest.method : improvedServiceTest.error,
        service: 'improvedEmailService'
      });
    } catch (error: any) {
      diagnostics.push({
        test: 'Service Email Amélioré',
        status: 'ERREUR',
        message: `Erreur lors du test: ${error.message}`,
        service: 'improvedEmailService'
      });
    }

    // 4. Statut des services
    diagnostics.push({
      test: 'Statut Service Standard',
      status: 'INFO',
      message: 'Configuration actuelle du service standard',
      details: emailService.getStatus()
    });

    diagnostics.push({
      test: 'Statut Service Amélioré',
      status: 'INFO',
      message: 'Configuration actuelle du service amélioré',
      details: improvedEmailService.getStatus()
    });

    // 5. Solutions globales pour l'erreur 535
    const successfulConfigs = diagnostics.filter(d => d.status === 'SUCCÈS' && d.config);
    const error535Solutions = [];

    if (successfulConfigs.length === 0) {
      error535Solutions.push({
        title: '🚨 Solutions pour l\'erreur 535 (Authentication Failed)',
        solutions: [
          '1. 📧 **Vérifiez l\'existence de l\'email**: L\'adresse email doit être créée dans votre panneau Hostinger',
          '2. 🔑 **Testez les identifiants**: Utilisez un client email (Thunderbird, Outlook) pour vérifier que vous pouvez vous connecter',
          '3. 🔐 **Mot de passe correct**: Assurez-vous qu\'il n\'y a pas de faute de frappe dans le mot de passe',
          '4. 🌐 **Domaine correct**: Le domaine de l\'email doit être hébergé chez Hostinger',
          '5. ⚙️ **Configuration SMTP**: Activez l\'accès SMTP dans les paramètres de l\'email',
          '6. 🔄 **Réinitialisation**: Essayez de réinitialiser le mot de passe de l\'email',
          '7. 📞 **Support**: Contactez le support Hostinger pour vérifier la configuration de votre email'
        ]
      });
    }

    // 6. Recommandations finales
    const recommendations = [];

    if (successfulConfigs.length === 0) {
      recommendations.push('❌ Aucune configuration SMTP ne fonctionne - Erreur 535 détectée');
      recommendations.push('🔧 Action requise: Vérifiez vos identifiants dans le panneau Hostinger');
      recommendations.push('📧 Assurez-vous que l\'adresse email existe et est active');
      recommendations.push('🔐 Testez vos identifiants avec un client email avant de continuer');
      recommendations.push('📞 Si le problème persiste, contactez le support Hostinger');
    } else {
      recommendations.push(`✅ ${successfulConfigs.length} configuration(s) fonctionnelle(s)`);
      recommendations.push('✉️ Vous pouvez envoyer des emails de test');
      const bestConfig = successfulConfigs[0];
      recommendations.push(`🎯 Configuration recommandée: ${bestConfig.test}`);
    }

    console.log('🔍 Diagnostic terminé');

    return NextResponse.json({
      success: true,
      message: 'Diagnostic terminé avec succès',
      summary: {
        totalTests: diagnostics.length,
        successful: diagnostics.filter(d => d.status === 'SUCCÈS').length,
        failed: diagnostics.filter(d => d.status === 'ÉCHEC').length,
        workingConfigs: successfulConfigs.length
      },
      diagnostics,
      error535Solutions,
      recommendations,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Erreur diagnostic SMTP:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur lors du diagnostic',
      details: error.message
    }, { status: 500 });
  }
}
