
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  CreditCard,
  CheckCircle,
  Edit,
  Trash2,
  Share2,
  Download,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

interface Event {
  id: number;
  title: string;
  description: string;
  longDescription?: string;
  date: string;
  time: string;
  endTime?: string;
  location: string;
  address: string;
  type: string;
  status: string;
  participants: number;
  maxParticipants?: number;
  organizer: string;
  organizerContact?: string;
  price: number;
  registrationRequired: boolean;
  registrationDeadline?: string;
  agenda?: string[];
  requirements?: string[];
  createdBy: string;
  createdDate: string;
}

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const eventId = params?.id as string;

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      try {
        console.log('🔄 Chargement des détails de l\'événement:', eventId);
        
        const response = await fetch(`/api/events/${eventId}`);
        if (!response.ok) {
          throw new Error('Événement non trouvé');
        }
        
        const data = await response.json();
        const apiEvent = data.event;
        
        console.log('📊 Données reçues:', apiEvent);
        
        // Transformer les données API au format attendu par le composant
        const eventDate = new Date(apiEvent.date);
        const endEventDate = apiEvent.endDate ? new Date(apiEvent.endDate) : null;
        
        const formattedEvent: Event = {
          id: apiEvent.id,
          title: apiEvent.title,
          description: apiEvent.description,
          longDescription: apiEvent.longDescription,
          date: eventDate.toISOString().split('T')[0],
          time: eventDate.toTimeString().split(' ')[0].substring(0, 5),
          endTime: endEventDate ? endEventDate.toTimeString().split(' ')[0].substring(0, 5) : undefined,
          location: apiEvent.location,
          address: apiEvent.address,
          type: apiEvent.type,
          status: apiEvent.status,
          participants: 0, // À implémenter avec les participations
          maxParticipants: apiEvent.maxParticipants,
          organizer: apiEvent.organizer,
          organizerContact: apiEvent.organizerContact,
          price: apiEvent.price,
          registrationRequired: apiEvent.registrationRequired,
          registrationDeadline: apiEvent.registrationDeadline ? new Date(apiEvent.registrationDeadline).toISOString().split('T')[0] : undefined,
          agenda: Array.isArray(apiEvent.agenda) ? apiEvent.agenda : [],
          requirements: Array.isArray(apiEvent.requirements) ? apiEvent.requirements : [],
          createdBy: apiEvent.createdBy,
          createdDate: new Date(apiEvent.createdDate).toISOString().split('T')[0]
        };
        
        setEvent(formattedEvent);
        // Simuler le statut d'inscription pour l'instant
        setIsRegistered(Math.random() > 0.5);
        
      } catch (error) {
        console.error('❌ Erreur lors du chargement de l\'événement:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les détails de l\'événement.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      loadEvent();
    }
  }, [eventId, toast]);

  const handleRegister = async () => {
    setIsRegistering(true);
    try {
      // Simuler l'inscription
      setTimeout(() => {
        setIsRegistered(true);
        if (event) {
          setEvent({
            ...event,
            participants: event.participants + 1
          });
        }
        toast({
          title: 'Succès',
          description: 'Vous êtes maintenant inscrit à cet événement !',
        });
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

  const handleUnregister = async () => {
    try {
      // Simuler la désinscription
      setIsRegistered(false);
      if (event) {
        setEvent({
          ...event,
          participants: Math.max(0, event.participants - 1)
        });
      }
      toast({
        title: 'Succès',
        description: 'Vous êtes maintenant désinscrit de cet événement.',
      });
    } catch (error) {
      console.error('Erreur lors de la désinscription:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de vous désinscrire de cet événement.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = () => {
    router.push(`/dashboard/events/${eventId}/edit`);
  };

  const handleDelete = async () => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'événement "${event?.title}" ?`)) {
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

      toast({
        title: 'Succès',
        description: 'L\'événement a été supprimé avec succès.',
      });
      
      router.push('/dashboard/events');
    } catch (error) {
      console.error('❌ Erreur lors de la suppression:', error);
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Impossible de supprimer cet événement.',
        variant: 'destructive',
      });
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title,
          text: event?.description,
          url: window.location.href,
        });
      } catch (error) {
        // L'utilisateur a annulé le partage
      }
    } else {
      // Copier le lien dans le presse-papiers
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Lien copié',
        description: 'Le lien de l\'événement a été copié dans le presse-papiers.',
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

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Calendar className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Événement introuvable</h2>
        <p className="text-gray-600 mb-4">L'événement demandé n'existe pas ou n'est plus disponible.</p>
        <Button asChild>
          <Link href="/dashboard/events">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux événements
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/events">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
            <div className="flex gap-2">
              {getStatusBadge(event.status)}
              {getTypeBadge(event.type)}
            </div>
          </div>
          <p className="text-gray-600">{event.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
          </Button>
          {canEditEvent(event) && (
            <>
              <Button variant="outline" size="sm" onClick={handleEdit}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete} className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {event.longDescription && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  {event.longDescription.split('\n').map((paragraph, index) => (
                    paragraph.trim() && (
                      <p key={index} className="mb-4 last:mb-0">
                        {paragraph.trim()}
                      </p>
                    )
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Programme */}
          {event.agenda && event.agenda.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Programme</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {event.agenda.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
                      <p className="text-gray-700">{item}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Prérequis */}
          {event.requirements && event.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Prérequis et exigences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {event.requirements.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-700">{item}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informations pratiques */}
          <Card>
            <CardHeader>
              <CardTitle>Informations pratiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{formatDate(event.date)}</p>
                  <p className="text-sm text-gray-600">
                    {event.time}
                    {event.endTime && ` - ${event.endTime}`}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{event.location}</p>
                  <p className="text-sm text-gray-600">{event.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">
                    {event.participants} participant{event.participants > 1 ? 's' : ''}
                  </p>
                  {event.maxParticipants && (
                    <p className="text-sm text-gray-600">
                      Maximum : {event.maxParticipants}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{event.organizer}</p>
                  {event.organizerContact && (
                    <p className="text-sm text-gray-600">{event.organizerContact}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{formatPrice(event.price)}</p>
                  <p className="text-sm text-gray-600">
                    {event.price === 0 ? 'Accès libre' : 'Participation payante'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inscription */}
          {event.status === 'UPCOMING' && event.registrationRequired && (
            <Card>
              <CardHeader>
                <CardTitle>Inscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {event.registrationDeadline && (
                  <p className="text-sm text-gray-600">
                    Date limite : {formatDate(event.registrationDeadline)}
                  </p>
                )}
                
                {isRegistered ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Vous êtes inscrit</span>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={handleUnregister}
                    >
                      Se désinscrire
                    </Button>
                  </div>
                ) : (
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={handleRegister}
                    disabled={isRegistering || Boolean(event.maxParticipants && event.participants >= event.maxParticipants)}
                  >
                    {isRegistering ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Inscription...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        S'inscrire
                      </>
                    )}
                  </Button>
                )}

                {event.maxParticipants && event.participants >= event.maxParticipants && (
                  <p className="text-sm text-red-600 text-center">
                    Événement complet
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Informations organisateur */}
          <Card>
            <CardHeader>
              <CardTitle>Organisateur</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                <p>Créé par <span className="font-medium">{event.createdBy}</span></p>
                <p>Le {formatDate(event.createdDate)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
