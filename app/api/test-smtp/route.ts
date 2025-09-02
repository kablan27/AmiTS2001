
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function GET() {
  try {
    console.log('🔍 Test SMTP rapide avec nouvelles configurations...');
    
    // Variables d'environnement (pas de nettoyage)
    const host = process.env.HOSTINGER_SMTP_HOST || process.env.EMAIL_HOST || '';
    const user = process.env.HOSTINGER_EMAIL_USER || process.env.EMAIL_USER || '';
    const pass = process.env.HOSTINGER_EMAIL_PASS || process.env.EMAIL_PASS || '';

    console.log('Host:', host);
    console.log('User:', user);
    console.log('Pass length:', pass.length);
    
    const configurations = [
      // Configuration qui FONCTIONNE (simplifiée)
      {
        name: 'Port 587 STARTTLS (Simple)',
        config: {
          host: host,
          port: 587,
          secure: false,
          auth: { user, pass },
          tls: {
            rejectUnauthorized: false
          }
        }
      }
    ];

    const results = [];

    for (const testConfig of configurations) {
      console.log(`\n🧪 Test ${testConfig.name}...`);
      
      try {
        const transporter = nodemailer.createTransport(testConfig.config as any);
        await transporter.verify();
        
        console.log(`✅ ${testConfig.name}: SUCCÈS`);
        results.push({
          configuration: testConfig.name,
          status: 'SUCCESS',
          message: 'Connexion réussie'
        });
        
        // Si une config fonctionne, on peut s'arrêter là
        break;
        
      } catch (error: any) {
        console.log(`❌ ${testConfig.name}: ÉCHEC -`, error.message);
        results.push({
          configuration: testConfig.name,
          status: 'FAILED',
          error: error.message,
          code: error.code,
          responseCode: error.responseCode
        });
      }
    }

    // Informations supplémentaires
    const summary = {
      host,
      user,
      passwordLength: pass.length,
      testResults: results,
      recommendation: results.find(r => r.status === 'SUCCESS') 
        ? `Utilisez la configuration: ${results.find(r => r.status === 'SUCCESS')?.configuration}`
        : 'Aucune configuration ne fonctionne - Vérifiez vos identifiants'
    };

    return NextResponse.json(summary);

  } catch (error: any) {
    console.error('Erreur lors du test SMTP:', error);
    return NextResponse.json(
      { error: 'Erreur lors du test SMTP', details: error.message },
      { status: 500 }
    );
  }
}
