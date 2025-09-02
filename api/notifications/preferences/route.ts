
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentification requise' },
        { status: 401 }
      );
    }

    // En production, récupérer depuis la base de données
    const preferences = {
      userId: session.user.id,
      email: true,
      app: true,
      sms: false,
      types: {
        FINANCIAL: { email: true, app: true, sms: false },
        EVENT: { email: true, app: true, sms: false },
        DOCUMENT: { email: false, app: true, sms: false },
        AID: { email: true, app: true, sms: false },
        MEMBERSHIP: { email: false, app: true, sms: false },
        REPORT: { email: false, app: true, sms: false },
        SYSTEM: { email: true, app: true, sms: false }
      },
      frequency: 'immediately'
    };

    return NextResponse.json(preferences);

  } catch (error) {
    console.error('Erreur API préférences:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentification requise' },
        { status: 401 }
      );
    }

    const body = await req.json();
    
    // Validation des données
    if (!body.types || typeof body.types !== 'object') {
      return NextResponse.json(
        { error: 'Données de préférences invalides' },
        { status: 400 }
      );
    }

    // En production, sauvegarder en base de données
    console.log('Préférences mises à jour pour l\'utilisateur:', session.user.id, body);

    return NextResponse.json({
      success: true,
      message: 'Préférences sauvegardées avec succès'
    });

  } catch (error) {
    console.error('Erreur sauvegarde préférences:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
