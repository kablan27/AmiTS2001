
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Calendar,
  Search,
  MapPin,
  Users,
  Clock,
  User,
  Edit,
  Trash2,
  Eye,
  ExternalLink,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  address: string;
  type: string;
  status: string;
  participants: number;
  maxParticipants?: number;
  organizer: string;
  price: number;
  registrationRequired: boolean;
  createdBy: string;
  createdDate: string;
}

export default function EventsClient() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [currentTab, setCurrentTab] = useState('all');
  const [isRegistering, setIsRegistering] = useState(false);
  
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Charger les données depuis l'API
    const loadEvents = async () => {
      setLoading(true);
      try {
        console.log('🔄 Chargement des événements depuis l\'API...');
        
        const response = await fetch('/api/events');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('📊 Données reçues:', data);
        
        // Transformer les données API au format attendu par le composant
        const formattedEvents = data.events?.map((event: any) => ({
          id: event.id,
          title: event.title,
          description: event.description,
          date: new Date(event.date).toISOString().split('T')[0],
          time: new Date(event.date).toTimeString().split(' ')[0].substring(0, 5),
          location: event.location,
          address: event.address,
          type: event.type,
          status: event.status,
          participants: 0, // À implémenter avec les participations
          maxParticipants: event.maxParticipants,
          organizer: event.organizer,
          price: event.price,
          registrationRequired: event.registrationRequired,
          createdBy: event.createdBy,
          createdDate: new Date(event.createdDate).toISOString().split('T')[0]
        })) || [];
        
        console.log('✅ Événements formatés:', formattedEvents);
        setEvents(formattedEvents);
        setFilteredEvents(formattedEvents);
      } catch (error) {
        console.error('❌ Erreur lors du chargement des événements:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les événements.',
          variant: 'destructive',
        });
        
        // En cas d'erreur, utiliser des données par défaut
        setEvents([]);
        setFilteredEvents([]);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, [toast]);

  // Filtrage des événements
  useEffect(() => {
    let filtered = events;

    // Filtrer par onglet (statut)
    if (currentTab !== 'all') {
      filtered = filtered.filter(event => event.status === currentTab);
    }

    // Filtrer par recherche
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.organizer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrer par type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(event => event.type === typeFilter);
    }

    // Filtrer par lieu
    if (locationFilter !== 'all') {
      filtered = filtered.filter(event =>
        event.location.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
  }, [events, currentTab, searchTerm, typeFilter, locationFilter]);

  const handleRegister = async (eventId: number) => {
    setIsRegistering(true);
    try {
      // Ici, nous ferions l'appel API pour l'inscription
      console.log('Inscription à l\'événement:', eventId);
      
      // Simuler l'inscription
      setTimeout(() => {
        toast({
          title: 'Succès',
          description: 'Vous êtes maintenant inscrit à cet événement !',
        });
        
        // Mettre à jour le nombre de participants
        setEvents(prev => prev.map(event => 
          event.id === eventId 
            ? { ...event, participants: event.participants + 1 }
            : event
        ));
        
        setIsRegistering(false);
      }, 1500);
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de vous inscrire à cet événement.',
        variant: 'destructive',
      });
      setIsRegistering(false);
    }
  };

  const handleEdit = (eventId: number) => {
    router.push(`/dashboard/events/${eventId}/edit`);
  };

  const handleDelete = async (eventId: number, eventTitle: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'événement "${eventTitle}" ?`)) {
      return;
    }

    try {
      console.log('🗑️ Suppression de l\'événement:', eventId);
      
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression');
      }

      // Retirer l'événement de la liste locale
      setEvents(prev => prev.filter(event => event.id !== eventId));
      
      toast({
        title: 'Succès',
        description: 'L\'événement a été supprimé avec succès.',
      });
    } catch (error) {
      console.error('❌ Erreur lors de la suppression:', error);
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de supprimer cet événement.',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'UPCOMING':
        return <Badge className="bg-blue-100 text-blue-800">À venir</Badge>;
      case 'ONGOING':
        return <Badge className="bg-green-100 text-green-800">En cours</Badge>;
      case 'COMPLETED':
        return <Badge className="bg-gray-100 text-gray-800">Terminé</Badge>;
      case 'CANCELLED':
        return <Badge className="bg-red-100 text-red-800">Annulé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const badges = {
      'MEETING': { label: 'Assemblée', color: 'bg-purple-100 text-purple-800' },
      'NETWORKING': { label: 'Networking', color: 'bg-blue-100 text-blue-800' },
      'TRAINING': { label: 'Formation', color: 'bg-green-100 text-green-800' },
      'SPORT': { label: 'Sport', color: 'bg-orange-100 text-orange-800' },
      'SOLIDARITY': { label: 'Solidarité', color: 'bg-pink-100 text-pink-800' }
    };
    const badge = badges[type as keyof typeof badges] || { label: type, color: 'bg-gray-100 text-gray-800' };
    return <Badge className={badge.color}>{badge.label}</Badge>;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    if (price === 0) return 'Gratuit';
    return `${price.toLocaleString()} FCFA`;
  };

  const canEditEvent = (event: Event) => {
    return session?.user?.isSystemAdmin || event.createdBy === session?.user?.firstName;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Onglets par statut */}
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="UPCOMING">À venir</TabsTrigger>
          <TabsTrigger value="ONGOING">En cours</TabsTrigger>
          <TabsTrigger value="COMPLETED">Terminés</TabsTrigger>
          <TabsTrigger value="my-events">Mes événements</TabsTrigger>
        </TabsList>

        {/* Filtres et recherche */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input 
                  placeholder="Rechercher un événement..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="MEETING">Assemblée</SelectItem>
                    <SelectItem value="NETWORKING">Networking</SelectItem>
                    <SelectItem value="TRAINING">Formation</SelectItem>
                    <SelectItem value="SPORT">Sport</SelectItem>
                    <SelectItem value="SOLIDARITY">Solidarité</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Lieu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="INPHB">INPHB</SelectItem>
                    <SelectItem value="Abidjan">Abidjan</SelectItem>
                    <SelectItem value="ligne">En ligne</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value={currentTab} className="space-y-4">
          {filteredEvents.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun événement trouvé
                </h3>
                <p className="text-gray-600">
                  Aucun événement ne correspond à vos critères de recherche.
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredEvents.map((event) => (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {event.title}
                        </h3>
                        <div className="flex gap-2">
                          {getStatusBadge(event.status)}
                          {getTypeBadge(event.type)}
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {event.description}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-blue-500" />
                          <div>
                            <div className="font-medium">{formatDate(event.date)}</div>
                            <div>{event.time}</div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-red-500" />
                          <div>
                            <div className="font-medium">{event.location}</div>
                            <div className="text-xs">{event.address}</div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-green-500" />
                          <div>
                            <div className="font-medium">
                              {event.participants} participant{event.participants > 1 ? 's' : ''}
                            </div>
                            {event.maxParticipants && (
                              <div className="text-xs">
                                / {event.maxParticipants} max
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2 text-purple-500" />
                          <div>
                            <div className="font-medium">{event.organizer}</div>
                            <div className="text-xs">{formatPrice(event.price)}</div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            {event.registrationRequired ? 'Inscription requise' : 'Inscription libre'} • Créé par {event.createdBy}
                          </div>
                          <div className="flex gap-2">
                            {event.status === 'UPCOMING' && event.registrationRequired && (
                              <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => handleRegister(event.id)}
                                disabled={isRegistering}
                              >
                                {isRegistering ? (
                                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                ) : null}
                                S'inscrire
                              </Button>
                            )}
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/dashboard/events/${event.id}`}>
                                <Eye className="h-4 w-4 mr-1" />
                                Détails
                              </Link>
                            </Button>
                            {canEditEvent(event) && (
                              <>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleEdit(event.id)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => handleDelete(event.id, event.title)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
