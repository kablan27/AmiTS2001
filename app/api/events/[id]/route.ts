
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Récupérer un événement spécifique
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }

    const event = await prisma.event.findUnique({
      where: {
        id: parseInt(params.id)
      }
    });

    if (!event) {
      return NextResponse.json({ message: 'Événement non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json({ message: 'Erreur serveur' }, { status: 500 });
  }
}

// PUT - Mettre à jour un événement
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ message: 'Seuls les administrateurs peuvent modifier des événements' }, { status: 403 });
    }

    const body = await request.json();
    const eventId = parseInt(params.id);

    // Vérifier si l'événement existe
    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!existingEvent) {
      return NextResponse.json({ message: 'Événement non trouvé' }, { status: 404 });
    }

    // Mettre à jour l'événement
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        ...body,
        updatedDate: new Date()
      }
    });

    return NextResponse.json({ message: 'Événement mis à jour avec succès', event: updatedEvent });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json({ message: 'Erreur lors de la mise à jour de l\'événement' }, { status: 500 });
  }
}

// DELETE - Supprimer un événement
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ message: 'Seuls les administrateurs peuvent supprimer des événements' }, { status: 403 });
    }

    const eventId = parseInt(params.id);

    // Vérifier si l'événement existe
    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!existingEvent) {
      return NextResponse.json({ message: 'Événement non trouvé' }, { status: 404 });
    }

    // Supprimer l'événement
    await prisma.event.delete({
      where: { id: eventId }
    });

    return NextResponse.json({ message: 'Événement supprimé avec succès' });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ message: 'Erreur lors de la suppression de l\'événement' }, { status: 500 });
  }
}
