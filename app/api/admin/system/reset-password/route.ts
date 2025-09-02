
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { emailService } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Vérifier que l'utilisateur est un admin système
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    console.log('🔐 Réinitialisation de mot de passe par admin pour utilisateur:', userId);

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    console.log('✅ Utilisateur trouvé:', user.email);

    // Générer un token sécurisé
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 heures pour les réinitialisations admin

    // Supprimer les anciens tokens pour cet email
    await prisma.passwordResetToken.deleteMany({
      where: { email: user.email.toLowerCase() },
    });

    // Créer le nouveau token
    await prisma.passwordResetToken.create({
      data: {
        token,
        email: user.email.toLowerCase(),
        expires,
      },
    });

    console.log('🎫 Token de réinitialisation créé');

    // Construire l'URL de réinitialisation
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`;

    // Envoyer l'email avec un message spécial pour les réinitialisations admin
    await emailService.sendEmail({
      to: user.email,
      subject: 'Réinitialisation de mot de passe par l\'administrateur - AmiTS 2001 - INPHB',
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="${process.env.NEXTAUTH_URL}/images/logo-amits.png" alt="Logo AmiTS" style="height: 60px; width: auto; margin-bottom: 15px;" />
              <h1 style="color: #1f2937; margin: 0;">AmiTS 2001 - INPHB</h1>
            </div>
            
            <div style="background-color: #fef2f2; border: 1px solid #fecaca; padding: 25px; border-radius: 8px; margin-bottom: 20px;">
              <h2 style="color: #dc2626; margin-top: 0;">🔐 Réinitialisation de mot de passe</h2>
              <p style="color: #4b5563; line-height: 1.6;">
                Bonjour <strong>${user.firstName} ${user.lastName}</strong>,
              </p>
              <p style="color: #4b5563; line-height: 1.6;">
                L'administrateur système a déclenché une réinitialisation de votre mot de passe pour votre compte AmiTS 2001 - INPHB.
                Pour des raisons de sécurité, vous devez créer un nouveau mot de passe.
              </p>
              <p style="color: #4b5563; line-height: 1.6;">
                Cliquez sur le bouton ci-dessous pour définir votre nouveau mot de passe :
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background-color: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Créer un nouveau mot de passe
                </a>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
                Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                <a href="${resetUrl}" style="color: #dc2626; word-break: break-all;">${resetUrl}</a>
              </p>
            </div>
            
            <div style="background-color: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="color: #92400e; margin: 0; font-size: 14px;">
                <strong>⚠️ Important :</strong> Ce lien est valide pendant 24 heures.
                Cette action a été effectuée par un administrateur système.
                Si vous avez des questions, contactez le bureau exécutif de l'association.
              </p>
            </div>
            
            <div style="background-color: #f0f9ff; border: 1px solid #0ea5e9; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
              <p style="color: #0c4a6e; margin: 0; font-size: 14px;">
                <strong>ℹ️ Informations :</strong><br>
                • Réinitialisation effectuée par : Administrateur Système<br>
                • Date : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}<br>
                • Validité du lien : 24 heures
              </p>
            </div>
            
            <div style="text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              <p>© 2025 AmiTS 2001 - INPHB - AMICALE DES TECHNICIENS SUPERIEURS DE LA PROMOTION 2001 DE L'INP-HB DE YAMOUSSOUKRO</p>
              <p>Institut National Polytechnique Félix Houphouët-Boigny</p>
              <p>Cette action a été effectuée par l'administration système</p>
            </div>
          </body>
        </html>
      `,
      text: `
Bonjour ${user.firstName} ${user.lastName},

L'administrateur système a déclenché une réinitialisation de votre mot de passe pour votre compte AmiTS 2001 - INPHB.

Pour des raisons de sécurité, vous devez créer un nouveau mot de passe.

Pour définir votre nouveau mot de passe, cliquez sur ce lien :
${resetUrl}

INFORMATIONS IMPORTANTES :
• Ce lien est valide pendant 24 heures
• Cette action a été effectuée par un administrateur système
• Date : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}

Si vous avez des questions, contactez le bureau exécutif de l'association.

Cordialement,
L'équipe AmiTS 2001 - INPHB
      `,
    });

    console.log('📧 Email de réinitialisation envoyé à:', user.email);

    return NextResponse.json({ 
      message: `Email de réinitialisation envoyé à ${user.firstName} ${user.lastName} (${user.email})`,
      success: true
    });

  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation par admin:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la réinitialisation du mot de passe' },
      { status: 500 }
    );
  }
}
