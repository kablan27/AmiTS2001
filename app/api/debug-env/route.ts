
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🔍 Debug variables d\'environnement depuis Next.js:');
    
    const envVars = {
      EMAIL_HOST: process.env.EMAIL_HOST || 'NOT SET',
      EMAIL_PORT: process.env.EMAIL_PORT || 'NOT SET',
      EMAIL_USER: process.env.EMAIL_USER || 'NOT SET',
      EMAIL_PASS: process.env.EMAIL_PASS ? `SET (${process.env.EMAIL_PASS.length} chars)` : 'NOT SET',
      HOSTINGER_SMTP_HOST: process.env.HOSTINGER_SMTP_HOST || 'NOT SET',
      HOSTINGER_SMTP_PORT: process.env.HOSTINGER_SMTP_PORT || 'NOT SET',
      HOSTINGER_EMAIL_USER: process.env.HOSTINGER_EMAIL_USER || 'NOT SET',
      HOSTINGER_EMAIL_PASS: process.env.HOSTINGER_EMAIL_PASS ? `SET (${process.env.HOSTINGER_EMAIL_PASS.length} chars)` : 'NOT SET',
      FROM_EMAIL: process.env.FROM_EMAIL || 'NOT SET',
      FROM_NAME: process.env.FROM_NAME || 'NOT SET'
    };

    console.log('Variables:', envVars);

    // Test direct de création de transporteur
    const nodemailer = require('nodemailer');
    
    const cleanVars = {
      host: (process.env.HOSTINGER_SMTP_HOST || process.env.EMAIL_HOST || '').replace(/['"]/g, ''),
      user: (process.env.HOSTINGER_EMAIL_USER || process.env.EMAIL_USER || '').replace(/['"]/g, ''),
      pass: (process.env.HOSTINGER_EMAIL_PASS || process.env.EMAIL_PASS || '').replace(/['"]/g, '')
    };

    console.log('Variables nettoyées:', {
      host: cleanVars.host,
      user: cleanVars.user,
      passLength: cleanVars.pass.length
    });

    // Test de connexion simple
    let testResult = 'NOT TESTED';
    try {
      const transporter = nodemailer.createTransport({
        host: cleanVars.host,
        port: 587,
        secure: false,
        requireTLS: true,
        auth: {
          user: cleanVars.user,
          pass: cleanVars.pass
        },
        tls: {
          rejectUnauthorized: false
        }
      });
      
      await transporter.verify();
      testResult = 'SUCCESS';
      console.log('✅ Test de connexion réussi depuis Next.js API !');
      
    } catch (error: any) {
      testResult = `FAILED: ${error.message}`;
      console.log('❌ Échec test connexion Next.js API:', error.message);
    }

    return NextResponse.json({
      environment: 'Next.js API Route',
      variables: envVars,
      cleanedVariables: {
        host: cleanVars.host,
        user: cleanVars.user,
        passLength: cleanVars.pass.length
      },
      connectionTest: testResult
    });

  } catch (error: any) {
    console.error('Erreur debug env:', error);
    return NextResponse.json(
      { error: 'Erreur debug env', details: error.message },
      { status: 500 }
    );
  }
}
