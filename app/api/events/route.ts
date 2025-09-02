
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Récupérer tous les événements
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }

    const events = await prisma.event.findMany({
      orderBy: {
        date: 'desc'
      }
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ message: 'Erreur serveur' }, { status: 500 });
  }
}

// POST - Créer un nouvel événement
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ message: 'Seuls les administrateurs peuvent créer des événements' }, { status: 403 });
    }

    const body = await request.json();
    
    const {
      title,
      description,
      longDescription,
      date,
      time,
      endTime,
      location,
      address,
      type,
      maxParticipants,
      organizer,
      organizerContact,
      price,
      registrationRequired,
      registrationDeadline,
      agenda,
      requirements,
      createdBy
    } = body;

    // Validation des champs requis
    if (!title || !description || !date || !time || !location || !address || !type || !organizer) {
      return NextResponse.json({ message: 'Tous les champs requis doivent être renseignés' }, { status: 400 });
    }

    // Validation des types
    const validTypes = ['MEETING', 'NETWORKING', 'TRAINING', 'SPORT', 'SOLIDARITY', 'OTHER'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ message: 'Type d\'événement invalide' }, { status: 400 });
    }

    // Créer l'événement
    const event = await prisma.event.create({
      data: {
        title,
        description,
        longDescription,
        date: new Date(`${date}T${time}`),
        endDate: endTime ? new Date(`${date}T${endTime}`) : null,
        location,
        address,
        type,
        maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
        organizer,
        organizerContact,
        price: price || 0,
        registrationRequired: registrationRequired || false,
        registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
        agenda: agenda || [],
        requirements: requirements || [],
        status: 'UPCOMING',
        createdBy,
        createdDate: new Date(),
        updatedDate: new Date()
      }
    });

    return NextResponse.json({ message: 'Événement créé avec succès', id: event.id }, { status: 201 });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json({ message: 'Erreur lors de la création de l\'événement' }, { status: 500 });
  }
}
