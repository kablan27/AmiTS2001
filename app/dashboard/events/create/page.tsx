
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Calendar, Clock, MapPin, Save, Users } from 'lucide-react';
import Link from 'next/link';

export default function CreateEventPage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    longDescription: '',
    date: '',
    time: '',
    endTime: '',
    location: '',
    address: '',
    type: 'MEETING',
    maxParticipants: '',
    organizer: '',
    organizerContact: '',
    price: '',
    registrationRequired: true,
    registrationDeadline: '',
    agenda: '',
    requirements: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session?.user?.isSystemAdmin) {
      toast.error('Vous n\'avez pas les permissions pour créer un événement');
      return;
    }

    setIsLoading(true);

    try {
      const eventData = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : 0,
        maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
        agenda: formData.agenda ? formData.agenda.split('\n').filter(item => item.trim() !== '') : [],
        requirements: formData.requirements ? formData.requirements.split('\n').filter(item => item.trim() !== '') : [],
        createdBy: session.user.firstName || session.user.name || 'Utilisateur'
      };

      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création de l\'événement');
      }

      const result = await response.json();
      toast.success('Événement créé avec succès !');
      router.push(`/dashboard/events/${result.id}`);
      
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error(error instanceof Error ? error.message : 'Erreur lors de la création de l\'événement');
    } finally {
      setIsLoading(false);
    }
  };

  if (!session?.user?.isSystemAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Users className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès restreint</h2>
        <p className="text-gray-600 mb-4">Seuls les administrateurs peuvent créer des événements.</p>
        <Button asChild>
          <Link href="/dashboard/events">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux événements
          </Link>
        </Button>
      </div>
    );
  }

  const eventTypes = [
    { value: 'MEETING', label: 'Assemblée' },
    { value: 'NETWORKING', label: 'Networking' },
    { value: 'TRAINING', label: 'Formation' },
    { value: 'SPORT', label: 'Sport' },
    { value: 'SOLIDARITY', label: 'Solidarité' },
    { value: 'OTHER', label: 'Autre' }
  ];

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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Créer un événement</h1>
          <p className="text-gray-600">Ajoutez un nouvel événement pour l'association</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Informations générales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Titre de l'événement *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Ex: Assemblée Générale Annuelle 2024"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description courte *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Description courte pour la liste des événements..."
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="longDescription">Description détaillée</Label>
                  <Textarea
                    id="longDescription"
                    value={formData.longDescription}
                    onChange={(e) => handleInputChange('longDescription', e.target.value)}
                    placeholder="Description détaillée qui apparaîtra sur la page de l'événement..."
                    rows={6}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Type d'événement *</Label>
                    <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {eventTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="organizer">Organisateur *</Label>
                    <Input
                      id="organizer"
                      value={formData.organizer}
                      onChange={(e) => handleInputChange('organizer', e.target.value)}
                      placeholder="Ex: Bureau Exécutif"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="organizerContact">Contact organisateur</Label>
                  <Input
                    id="organizerContact"
                    type="email"
                    value={formData.organizerContact}
                    onChange={(e) => handleInputChange('organizerContact', e.target.value)}
                    placeholder="contact@amits2001.org"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Date et heure
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="date">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="time">Heure de début *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => handleInputChange('time', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="endTime">Heure de fin</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => handleInputChange('endTime', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Lieu
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="location">Lieu *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Ex: INPHB - Amphithéâtre A"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="address">Adresse complète *</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Ex: Boulevard Lagunaire, Yamoussoukro"
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Programme</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="agenda">Programme de l'événement</Label>
                  <Textarea
                    id="agenda"
                    value={formData.agenda}
                    onChange={(e) => handleInputChange('agenda', e.target.value)}
                    placeholder="Un élément par ligne&#10;Ex:&#10;14:00 - Accueil et émargement&#10;14:30 - Mot de bienvenue du Président&#10;15:00 - Présentation du bilan"
                    rows={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">Un élément par ligne</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Exigences</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="requirements">Prérequis et exigences</Label>
                  <Textarea
                    id="requirements"
                    value={formData.requirements}
                    onChange={(e) => handleInputChange('requirements', e.target.value)}
                    placeholder="Un élément par ligne&#10;Ex:&#10;Carte d'identité ou passeport&#10;Attestation de membre à jour&#10;Masque sanitaire recommandé"
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 mt-1">Un élément par ligne</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Participation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="maxParticipants">Nombre max de participants</Label>
                  <Input
                    id="maxParticipants"
                    type="number"
                    value={formData.maxParticipants}
                    onChange={(e) => handleInputChange('maxParticipants', e.target.value)}
                    placeholder="Laisser vide pour illimité"
                    min="1"
                  />
                </div>

                <div>
                  <Label htmlFor="price">Prix (FCFA)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="0 pour gratuit"
                    min="0"
                    step="100"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="registrationRequired">Inscription requise</Label>
                  <Switch
                    id="registrationRequired"
                    checked={formData.registrationRequired}
                    onCheckedChange={(checked) => handleInputChange('registrationRequired', checked)}
                  />
                </div>

                {formData.registrationRequired && (
                  <div>
                    <Label htmlFor="registrationDeadline">Date limite d'inscription</Label>
                    <Input
                      id="registrationDeadline"
                      type="date"
                      value={formData.registrationDeadline}
                      onChange={(e) => handleInputChange('registrationDeadline', e.target.value)}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Création en cours...
                    </div>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Créer l'événement
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
