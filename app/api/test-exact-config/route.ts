
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🔍 Test avec configuration EXACTE du script autonome...');
    
    const nodemailer = require('nodemailer');
    
    // Configuration exacte qui fonctionne dans le script autonome
    const config = {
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
    };

    console.log('Configuration utilisée:', {
      host: config.host,
      port: config.port,
      user: config.auth.user,
      passLength: config.auth.pass.length
    });

    const transporter = nodemailer.createTransport(config);
    
    console.log('🔄 Test de connexion...');
    await transporter.verify();
    console.log('✅ SUCCÈS - Connexion réussie !');
    
    console.log('📨 Test d\'envoi d\'email...');
    const info = await transporter.sendMail({
      from: 'amits2001-inphb@amits-ci.org',
      to: 'amits2001-inphb@amits-ci.org',
      subject: 'Test SMTP depuis Next.js API - AmiTS 2001 - INPHB',
      text: 'Test de configuration SMTP réussi depuis l\'API Next.js !',
      html: '<p><strong>Test de configuration SMTP réussi depuis l\'API Next.js !</strong></p>'
    });
    
    console.log('✅ EMAIL ENVOYÉ depuis Next.js - ID:', info.messageId);
    
    return NextResponse.json({
      success: true,
      message: 'Test de connexion et envoi d\'email réussis !',
      messageId: info.messageId,
      config: {
        host: config.host,
        port: config.port,
        user: config.auth.user
      }
    });

  } catch (error: any) {
    console.error('❌ Erreur test exact config:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message,
      code: error.code,
      responseCode: error.responseCode,
      details: {
        message: error.message,
        code: error.code,
        command: error.command,
        response: error.response
      }
    });
  }
}
