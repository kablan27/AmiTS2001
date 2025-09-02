
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer les statistiques d'événements
    const now = new Date();
    
    // Total des événements
    const totalEvents = await prisma.event.count();
    
    // Événements à venir (date future)
    const upcomingEvents = await prisma.event.count({
      where: {
        date: {
          gt: now
        },
        status: {
          in: ['UPCOMING']
        }
      }
    });
    
    // Événements en cours 
    const ongoingEvents = await prisma.event.count({
      where: {
        status: 'ONGOING'
      }
    });
    
    // Événements terminés
    const completedEvents = await prisma.event.count({
      where: {
        status: 'COMPLETED'
      }
    });
    
    // Total des participations (approximatif - on pourrait améliorer avec MemberParticipation)
    const totalParticipations = await prisma.memberParticipation.count();
    
    // Participants uniques
    const uniqueParticipants = await prisma.memberParticipation.groupBy({
      by: ['memberId'],
    });
    
    const stats = {
      total: totalEvents,
      upcoming: upcomingEvents,
      ongoing: ongoingEvents,
      completed: completedEvents,
      totalParticipants: uniqueParticipants.length,
      totalParticipations: totalParticipations
    };

    console.log('📊 Statistiques d\'événements calculées:', stats);

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Error fetching events stats:', error);
    return NextResponse.json({ message: 'Erreur serveur' }, { status: 500 });
  }
}
