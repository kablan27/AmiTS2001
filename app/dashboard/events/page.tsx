
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Calendar,
  Plus,
  Users,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import EventsClient from './events-client';
import { prisma } from '@/lib/prisma';

async function getEventsStats() {
  try {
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
    
    // Participants uniques (approximatif - on pourrait améliorer avec MemberParticipation)
    const uniqueParticipants = await prisma.memberParticipation.groupBy({
      by: ['memberId'],
    });
    
    return {
      total: totalEvents,
      upcoming: upcomingEvents,
      ongoing: ongoingEvents,
      totalParticipants: uniqueParticipants.length
    };
  } catch (error) {
    console.error('Erreur lors du calcul des statistiques:', error);
    // Valeurs par défaut en cas d'erreur
    return {
      total: 0,
      upcoming: 0,
      ongoing: 0,
      totalParticipants: 0
    };
  }
}

export default async function EventsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  // Récupérer les vraies statistiques depuis la base de données
  const eventsStats = await getEventsStats();
  
  console.log('📊 Statistiques d\'événements chargées:', eventsStats);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Événements</h1>
          <p className="text-gray-600 mt-2">
            Découvrez et participez aux événements de l'association
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" asChild>
          <Link href="/dashboard/events/create">
            <Plus className="h-4 w-4 mr-2" />
            Créer un événement
          </Link>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Événements</p>
                <p className="text-2xl font-bold text-gray-900">{eventsStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">À venir</p>
                <p className="text-2xl font-bold text-gray-900">{eventsStats.upcoming}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-green-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En cours</p>
                <p className="text-2xl font-bold text-gray-900">{eventsStats.ongoing}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Participants</p>
                <p className="text-2xl font-bold text-gray-900">{eventsStats.totalParticipants}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des événements avec fonctionnalités */}
      <EventsClient />
    </div>
  );
}
