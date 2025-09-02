
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    console.log('🔍 Récupération des préférences de notifications pour:', session.user.email);

    // Récupérer les préférences depuis les paramètres système ou utilisateur
    const userPreferences = await prisma.systemSettings.findMany({
      where: {
        key: {
          startsWith: `notification_preferences_${session.user.id}`
        }
      }
    });

    // Préférences par défaut
    const defaultPreferences = {
      frequency: 'immediately',
      types: {
        FINANCIAL: { email: true, app: true, sms: false },
        EVENT: { email: true, app: true, sms: false },
        DOCUMENT: { email: true, app: true, sms: false },
        AID: { email: true, app: true, sms: false },
        MEMBERSHIP: { email: true, app: true, sms: false },
        SYSTEM: { email: true, app: true, sms: false }
      }
    };

    // Si des préférences existent, les fusionner avec les valeurs par défaut
    let preferences = defaultPreferences;
    if (userPreferences.length > 0) {
      const userPref = userPreferences.find(p => p.key === `notification_preferences_${session.user.id}`);
      if (userPref) {
        try {
          preferences = JSON.parse(userPref.value);
        } catch (error) {
          console.warn('⚠️ Erreur lors du parsing des préférences, utilisation des valeurs par défaut');
        }
      }
    }

    return NextResponse.json({ preferences });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des préférences:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des préférences' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const preferences = await request.json();

    if (!preferences) {
      return NextResponse.json(
        { error: 'Préférences requises' },
        { status: 400 }
      );
    }

    console.log('💾 Sauvegarde des préférences de notifications pour:', session.user.email);

    const prefKey = `notification_preferences_${session.user.id}`;

    // Sauvegarder ou mettre à jour les préférences
    await prisma.systemSettings.upsert({
      where: { key: prefKey },
      update: {
        value: JSON.stringify(preferences),
        updatedAt: new Date()
      },
      create: {
        key: prefKey,
        value: JSON.stringify(preferences)
      }
    });

    console.log('✅ Préférences de notifications sauvegardées avec succès');

    return NextResponse.json({
      success: true,
      message: 'Préférences sauvegardées avec succès',
      preferences
    });

  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde des préférences:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la sauvegarde des préférences' },
      { status: 500 }
    );
  }
}
