
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  memberStatus: string;
  memberNumber?: string;
  graduationYear?: string;
  address?: string;
  city?: string;
  profession?: string;
  company?: string;
  isValidMember: boolean;
  joinDate?: string;
}

interface EditMemberFormProps {
  member: Member;
}

export default function EditMemberForm({ member }: EditMemberFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: member.firstName || '',
    lastName: member.lastName || '',
    email: member.email || '',
    phone: member.phone || '',
    role: member.role || 'MEMBER',
    memberStatus: member.memberStatus || 'ADHERENT',
    memberNumber: member.memberNumber || '',
    graduationYear: member.graduationYear || '2001',
    address: member.address || '',
    city: member.city || '',
    profession: member.profession || '',
    company: member.company || '',
    isValidMember: member.isValidMember ?? false,
    joinDate: member.joinDate ? new Date(member.joinDate).toISOString().split('T')[0] : '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const router = useRouter();
  const { toast } = useToast();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName?.trim()) {
      newErrors.firstName = 'Le prénom est obligatoire';
    }

    if (!formData.lastName?.trim()) {
      newErrors.lastName = 'Le nom est obligatoire';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'L\'email est obligatoire';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'L\'email n\'est pas valide';
    }

    if (!formData.role) {
      newErrors.role = 'Le rôle est obligatoire';
    }

    if (!formData.memberStatus) {
      newErrors.memberStatus = 'Le statut membre est obligatoire';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation côté client
    if (!validateForm()) {
      toast({
        title: 'Erreur de validation',
        description: 'Veuillez corriger les erreurs dans le formulaire.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('🚀 Envoi de la modification pour le membre:', member.id);
      console.log('📤 Données à envoyer:', formData);

      const response = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      console.log('📨 Réponse reçue:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (response.ok) {
        const updatedMember = await response.json();
        console.log('✅ Membre mis à jour:', updatedMember);
        
        toast({
          title: 'Succès',
          description: `Le membre ${formData.firstName} ${formData.lastName} a été modifié avec succès.`,
        });
        
        // Attendre un peu avant de rediriger pour que l'utilisateur voie le message
        setTimeout(() => {
          router.push('/dashboard/members');
          router.refresh(); // Forcer le refresh de la page
        }, 1500);
      } else {
        const errorData = await response.json();
        console.error('❌ Erreur de l\'API:', errorData);
        
        throw new Error(errorData.error || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('❌ Erreur dans handleSubmit:', error);
      
      toast({
        title: 'Erreur',
        description: error instanceof Error 
          ? `Impossible de modifier le membre: ${error.message}` 
          : 'Impossible de modifier le membre. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prénom */}
        <div className="space-y-2">
          <Label htmlFor="firstName">Prénom *</Label>
          <Input
            id="firstName"
            value={formData.firstName}
            onChange={(e) => {
              setFormData({ ...formData, firstName: e.target.value });
              if (errors.firstName) setErrors({ ...errors, firstName: '' });
            }}
            className={errors.firstName ? 'border-red-500' : ''}
            required
          />
          {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
        </div>

        {/* Nom */}
        <div className="space-y-2">
          <Label htmlFor="lastName">Nom *</Label>
          <Input
            id="lastName"
            value={formData.lastName}
            onChange={(e) => {
              setFormData({ ...formData, lastName: e.target.value });
              if (errors.lastName) setErrors({ ...errors, lastName: '' });
            }}
            className={errors.lastName ? 'border-red-500' : ''}
            required
          />
          {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            className={errors.email ? 'border-red-500' : ''}
            required
          />
          {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
        </div>

        {/* Téléphone */}
        <div className="space-y-2">
          <Label htmlFor="phone">Téléphone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        {/* Rôle */}
        <div className="space-y-2">
          <Label htmlFor="role">Rôle *</Label>
          <Select 
            value={formData.role} 
            onValueChange={(value) => {
              setFormData({ ...formData, role: value });
              if (errors.role) setErrors({ ...errors, role: '' });
            }}
          >
            <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
              <SelectValue placeholder="Sélectionner un rôle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MEMBER">Membre</SelectItem>
              <SelectItem value="PRESIDENT">Président</SelectItem>
              <SelectItem value="TREASURER">Trésorier</SelectItem>
              <SelectItem value="SECRETARY_GENERAL">Secrétaire Général</SelectItem>
              <SelectItem value="ORGANIZATION_SECRETARY">Secrétaire à l'Organisation</SelectItem>
              <SelectItem value="AUDITOR">Commissaire</SelectItem>
              <SelectItem value="ADMIN">Administrateur</SelectItem>
            </SelectContent>
          </Select>
          {errors.role && <p className="text-sm text-red-500">{errors.role}</p>}
        </div>

        {/* Statut Membre */}
        <div className="space-y-2">
          <Label htmlFor="memberStatus">Statut *</Label>
          <Select 
            value={formData.memberStatus} 
            onValueChange={(value) => {
              setFormData({ ...formData, memberStatus: value });
              if (errors.memberStatus) setErrors({ ...errors, memberStatus: '' });
            }}
          >
            <SelectTrigger className={errors.memberStatus ? 'border-red-500' : ''}>
              <SelectValue placeholder="Sélectionner un statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADHERENT">Adhérent</SelectItem>
              <SelectItem value="ACTIVE">Actif</SelectItem>
              <SelectItem value="HONORARY">Honoraire</SelectItem>
              <SelectItem value="FOUNDER">Fondateur</SelectItem>
              <SelectItem value="SAGE_COMMITTEE">Comité des Sages</SelectItem>
            </SelectContent>
          </Select>
          {errors.memberStatus && <p className="text-sm text-red-500">{errors.memberStatus}</p>}
        </div>

        {/* Numéro de membre */}
        <div className="space-y-2">
          <Label htmlFor="memberNumber">Numéro de membre</Label>
          <Input
            id="memberNumber"
            value={formData.memberNumber}
            onChange={(e) => setFormData({ ...formData, memberNumber: e.target.value })}
          />
        </div>

        {/* Année de promotion */}
        <div className="space-y-2">
          <Label htmlFor="graduationYear">Année de promotion</Label>
          <Input
            id="graduationYear"
            value={formData.graduationYear}
            onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
          />
        </div>

        {/* Date d'adhésion */}
        <div className="space-y-2">
          <Label htmlFor="joinDate">Date d'adhésion</Label>
          <Input
            id="joinDate"
            type="date"
            value={formData.joinDate}
            onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
          />
        </div>

        {/* Adresse */}
        <div className="space-y-2">
          <Label htmlFor="address">Adresse</Label>
          <Input
            id="address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        {/* Ville */}
        <div className="space-y-2">
          <Label htmlFor="city">Ville</Label>
          <Input
            id="city"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
        </div>

        {/* Profession */}
        <div className="space-y-2">
          <Label htmlFor="profession">Profession</Label>
          <Input
            id="profession"
            value={formData.profession}
            onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
          />
        </div>

        {/* Entreprise */}
        <div className="space-y-2">
          <Label htmlFor="company">Entreprise</Label>
          <Input
            id="company"
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
          />
        </div>
      </div>

      {/* Membre validé */}
      <div className="flex items-center space-x-2">
        <Switch
          id="isValidMember"
          checked={formData.isValidMember}
          onCheckedChange={(checked) => setFormData({ ...formData, isValidMember: checked })}
        />
        <Label htmlFor="isValidMember">Membre validé</Label>
      </div>

      {/* Boutons */}
      <div className="flex gap-4 pt-6">
        <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Modification...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Modifier
            </>
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push('/dashboard/members')}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
