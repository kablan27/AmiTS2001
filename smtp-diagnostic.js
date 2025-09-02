
const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('🔍 DIAGNOSTIC SMTP DÉTAILLÉ - HOSTINGER');
console.log('=====================================');

const configs = [
  {
    name: 'Configuration 1: Port 587 STARTTLS avec adresse complète',
    host: 'smtp.hostinger.com',
    port: 587,
    secure: false,
    auth: {
      user: 'amits2001-inphb@amits-ci.org',
      pass: 'Root$admin2025%Wzh'
    },
    tls: {
      rejectUnauthorized: false
    }
  },
  {
    name: 'Configuration 2: Port 465 SSL avec adresse complète',
    host: 'smtp.hostinger.com',
    port: 465,
    secure: true,
    auth: {
      user: 'amits2001-inphb@amits-ci.org',
      pass: 'Root$admin2025%Wzh'
    },
    tls: {
      rejectUnauthorized: false
    }
  },
  {
    name: 'Configuration 3: Port 587 avec nom d\'utilisateur simple',
    host: 'smtp.hostinger.com',
    port: 587,
    secure: false,
    auth: {
      user: 'amits2001-inphb',
      pass: 'Root$admin2025%Wzh'
    },
    tls: {
      rejectUnauthorized: false
    }
  },
  {
    name: 'Configuration 4: Port 587 avec requireTLS',
    host: 'smtp.hostinger.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: 'amits2001-inphb@amits-ci.org',
      pass: 'Root$admin2025%Wzh'
    },
    tls: {
      rejectUnauthorized: false
    }
  },
  {
    name: 'Configuration 5: Serveur alternatif Hostinger',
    host: 'mail.amits-ci.org',
    port: 587,
    secure: false,
    auth: {
      user: 'amits2001-inphb@amits-ci.org',
      pass: 'Root$admin2025%Wzh'
    },
    tls: {
      rejectUnauthorized: false
    }
  }
];

async function testSMTPConfig(config) {
  console.log(`\n📧 Test: ${config.name}`);
  console.log('-------------------------------------------');
  console.log(`Host: ${config.host}`);
  console.log(`Port: ${config.port}`);
  console.log(`Secure: ${config.secure}`);
  console.log(`User: ${config.auth.user}`);
  console.log(`Pass: ${'*'.repeat(config.auth.pass.length)}`);
  
  try {
    const transporter = nodemailer.createTransport(config);
    
    console.log('🔄 Test de connexion en cours...');
    await transporter.verify();
    console.log('✅ SUCCÈS - Connexion SMTP réussie !');
    
    // Test d'envoi d'un email simple
    console.log('📨 Test d\'envoi d\'email...');
    const info = await transporter.sendMail({
      from: 'amits2001-inphb@amits-ci.org',
      to: 'amits2001-inphb@amits-ci.org',
      subject: 'Test SMTP - AmiTS 2001 - INPHB',
      text: 'Test de configuration SMTP réussi !',
      html: '<p><strong>Test de configuration SMTP réussi !</strong></p>'
    });
    
    console.log('✅ EMAIL ENVOYÉ - ID:', info.messageId);
    return { success: true, config: config.name };
    
  } catch (error) {
    console.log('❌ ÉCHEC:', error.message);
    
    // Diagnostic détaillé de l'erreur
    if (error.code) console.log('   Code d\'erreur:', error.code);
    if (error.response) console.log('   Réponse serveur:', error.response);
    if (error.responseCode) console.log('   Code de réponse:', error.responseCode);
    if (error.command) console.log('   Commande:', error.command);
    
    return { success: false, error: error.message, config: config.name };
  }
}

async function runDiagnostic() {
  console.log('🚀 Début du diagnostic SMTP...\n');
  
  const results = [];
  
  for (const config of configs) {
    const result = await testSMTPConfig(config);
    results.push(result);
    
    if (result.success) {
      console.log('\n🎉 CONFIGURATION FONCTIONNELLE TROUVÉE !');
      console.log(`Configuration: ${result.config}`);
      break;
    }
    
    // Pause entre les tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n📊 RÉSUMÉ DU DIAGNOSTIC');
  console.log('========================');
  results.forEach((result, index) => {
    if (result.success) {
      console.log(`✅ ${configs[index].name}: SUCCÈS`);
    } else {
      console.log(`❌ ${configs[index].name}: ${result.error}`);
    }
  });
  
  if (!results.some(r => r.success)) {
    console.log('\n🔧 RECOMMANDATIONS DE DÉPANNAGE');
    console.log('================================');
    console.log('1. Vérifiez que le compte email existe dans votre panel Hostinger');
    console.log('2. Assurez-vous que le mot de passe est correct');
    console.log('3. Vérifiez si l\'authentification à deux facteurs est activée');
    console.log('4. Consultez les paramètres de sécurité dans votre compte Hostinger');
    console.log('5. Essayez de créer un nouveau mot de passe d\'application si disponible');
    console.log('6. Contactez le support Hostinger pour vérifier les restrictions');
  }
}

runDiagnostic().catch(console.error);
