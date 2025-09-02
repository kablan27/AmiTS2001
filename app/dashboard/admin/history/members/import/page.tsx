

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Upload, Users, Calendar, FileText } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ImportMembersPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [importMethod, setImportMethod] = useState<'form' | 'csv'>('form');
  
  const [membersData, setMembersData] = useState([
    {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      profession: '',
      joinDate: '2020-03-07', // Date de fondation par défaut
      role: 'MEMBER',
      memberStatus: 'FOUNDER'
    }
  ]);

  const addMemberRow = () => {
    setMembersData([...membersData, {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      profession: '',
      joinDate: '2020-03-07',
      role: 'MEMBER',
      memberStatus: 'FOUNDER'
    }]);
  };

  const removeMemberRow = (index: number) => {
    if (membersData.length > 1) {
      setMembersData(membersData.filter((_, i) => i !== index));
    }
  };

  const updateMemberData = (index: number, field: string, value: string) => {
    const updated = [...membersData];
    updated[index] = { ...updated[index], [field]: value };
    setMembersData(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Valider les données
      for (let i = 0; i < membersData.length; i++) {
        const member = membersData[i];
        if (!member.firstName.trim() || !member.lastName.trim() || !member.email.trim()) {
          toast.error(`Veuillez remplir tous les champs requis pour le membre ${i + 1}`);
          setIsLoading(false);
          return;
        }
      }

      const response = await fetch('/api/admin/history/members/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          members: membersData.map(member => ({
            ...member,
            password: 'amits2001', // Mot de passe par défaut pour les membres historiques
            joinDate: member.joinDate ? new Date(member.joinDate).toISOString() : new Date('2020-03-07').toISOString()
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'import des membres');
      }

      const result = await response.json();
      toast.success(`${result.imported} membres importés avec succès !`);
      
      setTimeout(() => {
        router.push('/dashboard/admin/history');
      }, 1500);
      
    } catch (error) {
      console.error('Erreur lors de l\'import:', error);
      toast.error('Erreur lors de l\'import des membres');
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
            <Users className="h-6 w-6" />
            Import de membres historiques
          </h1>
          <p className="text-gray-600">Ajoutez les membres fondateurs et historiques de l'association</p>
        </div>
      </div>

      {/* Information sur l'association */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Calendar className="h-5 w-5" />
            Historique de l'association AmiTS 2001 - INPHB
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-blue-800">
            <p><strong>Date de fondation :</strong> 7 mars 2020</p>
            <p><strong>Promotion :</strong> Anciens TS 2001 de l'INP-HB</p>
            <p><strong>Objectif :</strong> Renseigner les informations historiques depuis la création</p>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Ajout de membres historiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {membersData.map((member, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">Membre {index + 1}</h3>
                    {membersData.length > 1 && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        onClick={() => removeMemberRow(index)}
                      >
                        Supprimer
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`firstName-${index}`}>Prénom *</Label>
                      <Input
                        id={`firstName-${index}`}
                        value={member.firstName}
                        onChange={(e) => updateMemberData(index, 'firstName', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`lastName-${index}`}>Nom de famille *</Label>
                      <Input
                        id={`lastName-${index}`}
                        value={member.lastName}
                        onChange={(e) => updateMemberData(index, 'lastName', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`email-${index}`}>Email *</Label>
                      <Input
                        id={`email-${index}`}
                        type="email"
                        value={member.email}
                        onChange={(e) => updateMemberData(index, 'email', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`phone-${index}`}>Téléphone</Label>
                      <Input
                        id={`phone-${index}`}
                        value={member.phone}
                        onChange={(e) => updateMemberData(index, 'phone', e.target.value)}
                        placeholder="+225 XX XX XX XX"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`joinDate-${index}`}>Date d'adhésion</Label>
                      <Input
                        id={`joinDate-${index}`}
                        type="date"
                        value={member.joinDate}
                        onChange={(e) => updateMemberData(index, 'joinDate', e.target.value)}
                        min="2020-03-07"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`memberStatus-${index}`}>Statut</Label>
                      <Select 
                        value={member.memberStatus} 
                        onValueChange={(value) => updateMemberData(index, 'memberStatus', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner le statut" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="FOUNDER">Fondateur</SelectItem>
                          <SelectItem value="ADHERENT">Adhérent</SelectItem>
                          <SelectItem value="ACTIVE">Actif</SelectItem>
                          <SelectItem value="HONORARY">Honoraire</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor={`role-${index}`}>Rôle</Label>
                      <Select 
                        value={member.role} 
                        onValueChange={(value) => updateMemberData(index, 'role', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner le rôle" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MEMBER">Membre</SelectItem>
                          <SelectItem value="SECRETARY_GENERAL">Secrétaire Général</SelectItem>
                          <SelectItem value="TREASURER">Trésorier</SelectItem>
                          <SelectItem value="AUDITOR">Commissaire</SelectItem>
                          <SelectItem value="ADMIN">Administrateur</SelectItem>
                          <SelectItem value="PRESIDENT">Président</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`profession-${index}`}>Profession</Label>
                    <Input
                      id={`profession-${index}`}
                      value={member.profession}
                      onChange={(e) => updateMemberData(index, 'profession', e.target.value)}
                      placeholder="Ingénieur, Développeur, etc."
                    />
                  </div>
                </div>
              ))}

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={addMemberRow}>
                  <Users className="h-4 w-4 mr-2" />
                  Ajouter un membre
                </Button>
              </div>

              <div className="flex gap-4 pt-4 border-t">
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Import en cours...
                    </div>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Importer les membres
                    </>
                  )}
                </Button>
                
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => router.push('/dashboard/admin/history')}
                  disabled={isLoading}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

