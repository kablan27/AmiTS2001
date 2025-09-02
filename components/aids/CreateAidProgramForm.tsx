
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  CalendarIcon,
  Plus,
  X,
  ArrowLeft,
  Save,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export function CreateAidProgramForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    targetAmount: '',
    maxBeneficiaries: '',
    startDate: '',
    endDate: '',
    organizer: '',
  });
  const [criteria, setCriteria] = useState<string[]>(['Être membre actif de l\'association']);
  const [newCriterion, setNewCriterion] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addCriterion = () => {
    if (newCriterion.trim() && !criteria.includes(newCriterion.trim())) {
      setCriteria([...criteria, newCriterion.trim()]);
      setNewCriterion('');
    }
  };

  const removeCriterion = (index: number) => {
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.category || 
        !formData.targetAmount || !formData.startDate || !formData.endDate) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      setIsSubmitting(true);
      toast.loading('Création du programme en cours...', { id: 'create-program' });

      const response = await fetch('/api/aids', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          criteria,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création');
      }

      const newProgram = await response.json();
      toast.success('Programme d\'aide créé avec succès !', { id: 'create-program' });
      router.push(`/dashboard/aids/${newProgram.id}`);
    } catch (error: any) {
      console.error('Erreur lors de la création:', error);
      toast.error(error.message, { id: 'create-program' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" asChild>
          <Link href="/dashboard/aids">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Annuler
          </Link>
        </Button>
        
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>Création...</>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Créer le programme
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Titre du programme *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ex: Aide aux études - Bourse AMITS"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Décrivez le programme d'aide, ses objectifs et modalités..."
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Catégorie *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => handleInputChange('category', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EDUCATION">Éducation</SelectItem>
                      <SelectItem value="EMERGENCY">Urgence</SelectItem>
                      <SelectItem value="ENTREPRENEURSHIP">Entrepreneuriat</SelectItem>
                      <SelectItem value="FAMILY">Famille</SelectItem>
                      <SelectItem value="MEDICAL">Médical</SelectItem>
                      <SelectItem value="HOUSING">Logement</SelectItem>
                      <SelectItem value="OTHER">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="organizer">Organisme responsable</Label>
                  <Input
                    id="organizer"
                    value={formData.organizer}
                    onChange={(e) => handleInputChange('organizer', e.target.value)}
                    placeholder="Ex: Commission Solidarité"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="targetAmount">Objectif financier (FCFA) *</Label>
                  <Input
                    id="targetAmount"
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => handleInputChange('targetAmount', e.target.value)}
                    placeholder="2000000"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="maxBeneficiaries">Nombre maximum de bénéficiaires</Label>
                  <Input
                    id="maxBeneficiaires"
                    type="number"
                    value={formData.maxBeneficiaries}
                    onChange={(e) => handleInputChange('maxBeneficiaries', e.target.value)}
                    placeholder="Laissez vide pour illimité"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Date de début *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">Date de fin *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Critères d'éligibilité */}
          <Card>
            <CardHeader>
              <CardTitle>Critères d'éligibilité</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {criteria.map((criterion, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant="outline" className="flex-1 justify-start">
                      {criterion}
                    </Badge>
                    {index > 0 && ( // Ne pas permettre de supprimer le premier critère (membre actif)
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCriterion(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={newCriterion}
                  onChange={(e) => setNewCriterion(e.target.value)}
                  placeholder="Ajouter un critère d'éligibilité..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCriterion())}
                />
                <Button type="button" onClick={addCriterion} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar d'aide */}
        <div className="space-y-6">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <h4 className="font-medium text-blue-800 mb-1">Conseils</h4>
                  <ul className="space-y-1 text-blue-700">
                    <li>• Soyez spécifique dans la description</li>
                    <li>• Définissez des critères d'éligibilité clairs</li>
                    <li>• Fixez un objectif financier réaliste</li>
                    <li>• Prévoyez une période suffisante</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Types de bénéficiaires</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              <ul className="space-y-1">
                <li>• <strong>Membres individuels</strong> : Un membre spécifique</li>
                <li>• <strong>Groupes de membres</strong> : Plusieurs membres</li>
                <li>• <strong>Familles</strong> : Famille d'un membre</li>
                <li>• <strong>Communauté</strong> : Ensemble de l'association</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
