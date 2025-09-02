

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AddHistoricalEventPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    longDescription: '',
    type: '',
    status: 'COMPLETED',
    date: '2020-03-07',
    endDate: '',
    location: '',
    address: '',
    organizer: '',
    organizerContact: '',
    maxParticipants: '',
    price: '0'
  });

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.type || !formData.date || !formData.location) {
      toast.error('Veuillez remplir tous les champs requis');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/history/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          date: new Date(formData.date).toISOString(),
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
          maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
          price: parseFloat(formData.price) || 0
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la création de l\'événement');
      }

      const result = await response.json();
      toast.success('Événement historique ajouté avec succès !');
      
      setTimeout(() => {
        router.push('/dashboard/admin/history');
      }, 1500);
      
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la création de l\'événement');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/admin/history">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="h-6 w-6" />
            Ajouter un événement historique
          </h1>
          <p className="text-gray-600">Enregistrez les activités passées de l'association</p>
        </div>
      </div>

      {/* Information */}
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-900">
            <Calendar className="h-5 w-5" />
            Événement historique
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-purple-800">
            Ajoutez les événements et activités passées de l'association depuis sa création.
          </p>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Titre de l'événement *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ex: Assemblée Générale Constitutive"
                  required
                />
              </div>

              <div>
                <Label htmlFor="type">Type d'événement *</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => handleInputChange('type', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MEETING">Réunion</SelectItem>
                    <SelectItem value="NETWORKING">Réseautage</SelectItem>
                    <SelectItem value="TRAINING">Formation</SelectItem>
                    <SelectItem value="SPORT">Activité sportive</SelectItem>
                    <SelectItem value="SOLIDARITY">Solidarité</SelectItem>
                    <SelectItem value="WEDDING">Mariage</SelectItem>
                    <SelectItem value="DEATH">Décès</SelectItem>
                    <SelectItem value="FESTIVE">Fête</SelectItem>
                    <SelectItem value="OTHER">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description courte *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Description courte de l'événement..."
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
                  placeholder="Description détaillée de l'événement..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Date et lieu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date de début *</Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">Date de fin</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Lieu *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="Ex: Salle de conférence INP-HB"
                  required
                />
              </div>

              <div>
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Adresse complète"
                />
              </div>

              <div>
                <Label htmlFor="status">Statut</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => handleInputChange('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COMPLETED">Terminé</SelectItem>
                    <SelectItem value="CANCELLED">Annulé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Organisation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="organizer">Organisateur</Label>
                <Input
                  id="organizer"
                  value={formData.organizer}
                  onChange={(e) => handleInputChange('organizer', e.target.value)}
                  placeholder="Nom de l'organisateur"
                />
              </div>

              <div>
                <Label htmlFor="organizerContact">Contact organisateur</Label>
                <Input
                  id="organizerContact"
                  value={formData.organizerContact}
                  onChange={(e) => handleInputChange('organizerContact', e.target.value)}
                  placeholder="Téléphone ou email"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxParticipants">Nombre max participants</Label>
                  <Input
                    id="maxParticipants"
                    type="number"
                    min="0"
                    value={formData.maxParticipants}
                    onChange={(e) => handleInputChange('maxParticipants', e.target.value)}
                    placeholder="50"
                  />
                </div>
                <div>
                  <Label htmlFor="price">Prix (FCFA)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                type="submit" 
                className="w-full bg-purple-600 hover:bg-purple-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Ajout en cours...
                  </div>
                ) : (
                  <>
                    <Calendar className="h-4 w-4 mr-2" />
                    Ajouter l'événement
                  </>
                )}
              </Button>
              
              <Button 
                type="button" 
                variant="outline" 
                className="w-full"
                onClick={() => router.push('/dashboard/admin/history')}
                disabled={isLoading}
              >
                Annuler
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}

