
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';
import { emailService } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Pour des raisons de sécurité, on retourne toujours un succès
    // même si l'email n'existe pas (pour éviter l'énumération d'emails)
    if (!user) {
      return NextResponse.json({ 
        message: 'Si un compte est associé à cet email, vous recevrez un lien de réinitialisation.' 
      });
    }

    // Générer un token sécurisé
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 heure

    // Supprimer les anciens tokens pour cet email
    await prisma.passwordResetToken.deleteMany({
      where: { email: email.toLowerCase() },
    });

    // Créer le nouveau token
    await prisma.passwordResetToken.create({
      data: {
        token,
        email: email.toLowerCase(),
        expires,
      },
    });

    // Construire l'URL de réinitialisation
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`;

    // Envoyer l'email
    await emailService.sendEmail({
      to: email,
      subject: 'Réinitialisation de votre mot de passe - AmiTS 2001 - INPHB',
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="${process.env.NEXTAUTH_URL}/images/logo-amits.png" alt="Logo AmiTS" style="height: 60px; width: auto; margin-bottom: 15px;" />
              <h1 style="color: #1f2937; margin: 0;">AmiTS 2001 - INPHB</h1>
            </div>
            
            <div style="background-color: #f9fafb; padding: 25px; border-radius: 8px; margin-bottom: 20px;">
              <h2 style="color: #1f2937; margin-top: 0;">Réinitialisation de mot de passe</h2>
              <p style="color: #4b5563; line-height: 1.6;">
                Bonjour <strong>${user.firstName} ${user.lastName}</strong>,
              </p>
              <p style="color: #4b5563; line-height: 1.6;">
                Vous avez demandé la réinitialisation de votre mot de passe pour votre compte AmiTS 2001 - INPHB.
                Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Réinitialiser mon mot de passe
                </a>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
                Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                <a href="${resetUrl}" style="color: #2563eb; word-break: break-all;">${resetUrl}</a>
              </p>
            </div>
            
            <div style="background-color: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="color: #92400e; margin: 0; font-size: 14px;">
                <strong>⚠️ Important :</strong> Ce lien est valide pendant 1 heure seulement.
                Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
              </p>
            </div>
            
            <div style="text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              <p>© 2025 AmiTS 2001 - INPHB - AMICALE DES TECHNICIENS SUPERIEURS DE LA PROMOTION 2001 DE L'INP-HB DE YAMOUSSOUKRO</p>
              <p>Institut National Polytechnique Félix Houphouët-Boigny</p>
            </div>
          </body>
        </html>
      `,
      text: `
Bonjour ${user.firstName} ${user.lastName},

Vous avez demandé la réinitialisation de votre mot de passe pour votre compte AmiTS 2001 - INPHB.

Pour créer un nouveau mot de passe, cliquez sur ce lien :
${resetUrl}

Ce lien est valide pendant 1 heure seulement.

Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.

Cordialement,
L'équipe AmiTS 2001 - INPHB
      `,
    });

    return NextResponse.json({ 
      message: 'Si un compte est associé à cet email, vous recevrez un lien de réinitialisation.' 
    });

  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue. Veuillez réessayer.' },
      { status: 500 }
    );
  }
}
