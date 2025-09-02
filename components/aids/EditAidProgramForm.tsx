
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
  Plus,
  X,
  ArrowLeft,
  Save
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

interface AidProgram {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  targetAmount: number;
  currentAmount: number;
  maxBeneficiaries: number | null;
  startDate: Date;
  endDate: Date;
  organizer: string;
  criteria: string[];
}

interface EditAidProgramFormProps {
  program: AidProgram;
}

export function EditAidProgramForm({ program }: EditAidProgramFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: program.title,
    description: program.description,
    category: program.category,
    status: program.status,
    targetAmount: program.targetAmount.toString(),
    currentAmount: program.currentAmount.toString(),
    maxBeneficiaries: program.maxBeneficiaries?.toString() || '',
    startDate: program.startDate.toISOString().split('T')[0],
    endDate: program.endDate.toISOString().split('T')[0],
    organizer: program.organizer,
  });
  const [criteria, setCriteria] = useState<string[]>(program.criteria);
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
      toast.loading('Modification en cours...', { id: 'update-program' });

      const response = await fetch(`/api/aids/${program.id}`, {
        method: 'PUT',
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
        throw new Error(errorData.error || 'Erreur lors de la modification');
      }

      toast.success('Programme d\'aide modifié avec succès !', { id: 'update-program' });
      router.push(`/dashboard/aids/${program.id}`);
    } catch (error: any) {
      console.error('Erreur lors de la modification:', error);
      toast.error(error.message, { id: 'update-program' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" asChild>
          <Link href={`/dashboard/aids/${program.id}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Annuler
          </Link>
        </Button>
        
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>Modification...</>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Enregistrer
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
                  <Label htmlFor="status">Statut</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => handleInputChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Actif</SelectItem>
                      <SelectItem value="SUSPENDED">Suspendu</SelectItem>
                      <SelectItem value="COMPLETED">Terminé</SelectItem>
                      <SelectItem value="CANCELLED">Annulé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="targetAmount">Objectif financier (FCFA) *</Label>
                  <Input
                    id="targetAmount"
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => handleInputChange('targetAmount', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="currentAmount">Montant collecté (FCFA)</Label>
                  <Input
                    id="currentAmount"
                    type="number"
                    value={formData.currentAmount}
                    onChange={(e) => handleInputChange('currentAmount', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="maxBeneficiaries">Max bénéficiaires</Label>
                  <Input
                    id="maxBeneficiaires"
                    type="number"
                    value={formData.maxBeneficiaries}
                    onChange={(e) => handleInputChange('maxBeneficiaries', e.target.value)}
                    placeholder="Illimité"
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
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCriterion(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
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

        {/* Sidebar de progression */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Progression actuelle</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Collecté</span>
                  <span className="font-medium">{parseInt(formData.currentAmount).toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Objectif</span>
                  <span className="font-medium">{parseInt(formData.targetAmount).toLocaleString()} FCFA</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min((parseInt(formData.currentAmount) / parseInt(formData.targetAmount)) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="text-xs text-center text-gray-500">
                  {Math.round((parseInt(formData.currentAmount) / parseInt(formData.targetAmount)) * 100)}% atteint
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Bénéficiaires</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              <p>Les bénéficiaires peuvent être :</p>
              <ul className="space-y-1 mt-2">
                <li>• <strong>Membres individuels</strong></li>
                <li>• <strong>Groupes de membres</strong></li>
                <li>• <strong>Familles de membres</strong></li>
                <li>• <strong>L'association entière</strong></li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
