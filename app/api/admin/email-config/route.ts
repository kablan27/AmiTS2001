import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.role || session.user.role !== 'SYSTEM_ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: false,
      error: 'Cette API de configuration email a été supprimée',
      message: 'Le système SMTP est déjà configuré et fonctionne parfaitement. Aucune configuration supplémentaire n\'est nécessaire.'
    }, { status: 410 });

  } catch (error: any) {
    console.error('Erreur API email-config:', error);
    return NextResponse.json({
      success: false,
      error: 'API non disponible',
      details: error.message
    }, { status: 410 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.role || session.user.role !== 'SYSTEM_ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: false,
      error: 'Cette API de configuration email a été supprimée',
      message: 'Le système SMTP est déjà configuré et fonctionne parfaitement.'
    }, { status: 410 });

  } catch (error: any) {
    console.error('Erreur API email-config:', error);
    return NextResponse.json({
      success: false,
      error: 'API non disponible',
      details: error.message
    }, { status: 410 });
  }
}