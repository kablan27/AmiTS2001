

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Seuls les administrateurs système peuvent ajouter des événements historiques
    if (!session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const data = await request.json();

    // Validation des données
    if (!data.title || !data.description || !data.type || !data.date || !data.location) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    // Créer l'événement historique
    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        longDescription: data.longDescription || null,
        type: data.type,
        status: data.status || 'COMPLETED',
        date: new Date(data.date),
        endDate: data.endDate ? new Date(data.endDate) : null,
        location: data.location,
        address: data.address || '',
        organizer: data.organizer || 'AmiTS 2001 - INPHB',
        organizerContact: data.organizerContact || null,
        maxParticipants: data.maxParticipants || null,
        price: data.price || 0,
        createdBy: session.user.id,
        registrationRequired: false, // Les événements historiques n'ont pas besoin d'inscription
      }
    });

    return NextResponse.json({
      success: true,
      event: {
        id: event.id,
        title: event.title,
        type: event.type,
        date: event.date,
        location: event.location
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'événement historique:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

