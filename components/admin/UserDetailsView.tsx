
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { toast } from 'react-hot-toast';
import { getRoleBadgeColor, translateRole } from '@/lib/utils';
import {
  ArrowLeft,
  User,
  Mail,
  Calendar,
  Shield,
  Activity,
  Save,
  UserCheck,
  UserX,
  Edit,
  AlertTriangle,
} from 'lucide-react';

interface UserDetails {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  role: string;
  memberStatus?: string;
  isValidMember: boolean;
  isSystemAdmin: boolean;
  joinDate: string;
  lastLogin?: string;
  registrationNumber?: string;
  notes?: string;
}

interface Props {
  userId: string;
}

export default function UserDetailsView({ userId }: Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const [user, setUser] = useState<UserDetails | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editedUser, setEditedUser] = useState<UserDetails | null>(null);

  useEffect(() => {
    if (session?.user?.isSystemAdmin) {
      fetchUserDetails();
    }
  }, [session, userId]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/system/users/${userId}`);
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des détails utilisateur');
      }
      const userData = await response.json();
      setUser(userData);
      setEditedUser(userData);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Impossible de charger les détails de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editedUser) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/admin/system/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedUser),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde');
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
      setEditedUser(updatedUser);
      setIsEditing(false);
      toast.success('Modifications sauvegardées avec succès');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast.error('Erreur lors de la sauvegarde des modifications');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const toggleUserStatus = async (action: 'approve' | 'reject') => {
    if (!user) return;

    try {
      const response = await fetch('/api/admin/system/validate-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, action }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour du statut');
      }

      await fetchUserDetails();
      toast.success(`Utilisateur ${action === 'approve' ? 'validé' : 'rejeté'} avec succès`);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };



  // Vérifier les permissions
  if (!session?.user?.isSystemAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-red-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Accès Refusé</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas les permissions requises pour accéder à cette page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Activity className="w-8 h-8 mx-auto animate-spin mb-2" />
          <p>Chargement des détails de l'utilisateur...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Utilisateur introuvable</h3>
            <p className="text-muted-foreground mb-4">
              L'utilisateur demandé n'existe pas ou n'est plus disponible.
            </p>
            <Button onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Modifier
            </Button>
          )}
          {isEditing && (
            <>
              <Button variant="outline" onClick={handleCancel}>
                Annuler
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Informations Personnelles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom</Label>
                {isEditing ? (
                  <Input
                    id="firstName"
                    value={editedUser?.firstName || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, firstName: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.firstName}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom</Label>
                {isEditing ? (
                  <Input
                    id="lastName"
                    value={editedUser?.lastName || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, lastName: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.lastName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={editedUser?.email || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, email: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    value={editedUser?.phone || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, phone: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.phone || 'Non renseigné'}</p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Adresse</Label>
                {isEditing ? (
                  <Input
                    id="address"
                    value={editedUser?.address || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, address: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.address || 'Non renseignée'}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                {isEditing ? (
                  <Select
                    value={editedUser?.role || ''}
                    onValueChange={(value) => 
                      setEditedUser(prev => prev ? {...prev, role: value} : null)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">Membre</SelectItem>
                      <SelectItem value="PRESIDENT">Président</SelectItem>
                      <SelectItem value="TREASURER">Trésorier</SelectItem>
                      <SelectItem value="SECRETARY_GENERAL">Secrétaire Général</SelectItem>
                      <SelectItem value="ORGANIZATION_SECRETARY">Secrétaire à l'Organisation</SelectItem>
                      <SelectItem value="ADMIN">Administrateur</SelectItem>
                      <SelectItem value="SYSTEM_ADMIN">Admin Système</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant="outline" className={getRoleBadgeColor(user.role)}>
                    {translateRole(user.role)}
                  </Badge>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="registrationNumber">Numéro d'inscription</Label>
                {isEditing ? (
                  <Input
                    id="registrationNumber"
                    value={editedUser?.registrationNumber || ''}
                    onChange={(e) => 
                      setEditedUser(prev => prev ? {...prev, registrationNumber: e.target.value} : null)
                    }
                  />
                ) : (
                  <p className="text-sm">{user.registrationNumber || 'Non attribué'}</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="notes">Notes administratives</Label>
              {isEditing ? (
                <Textarea
                  id="notes"
                  value={editedUser?.notes || ''}
                  onChange={(e) => 
                    setEditedUser(prev => prev ? {...prev, notes: e.target.value} : null)
                  }
                  rows={3}
                />
              ) : (
                <p className="text-sm">{user.notes || 'Aucune note'}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Statut et actions */}
        <div className="space-y-6">
          {/* Statut */}
          <Card>
            <CardHeader>
              <CardTitle>Statut</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <Badge variant={user.isSystemAdmin ? "default" : user.isValidMember ? "default" : "secondary"}>
                  {user.isSystemAdmin ? 'Admin Système' : 
                   user.isValidMember ? 'Membre Validé' : 'En attente'}
                </Badge>
              </div>

              {!user.isValidMember && !user.isSystemAdmin && (
                <div className="flex flex-col gap-2">
                  <Button 
                    size="sm" 
                    onClick={() => toggleUserStatus('approve')}
                    className="w-full"
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    Valider le membre
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    onClick={() => toggleUserStatus('reject')}
                    className="w-full"
                  >
                    <UserX className="w-4 h-4 mr-2" />
                    Rejeter
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informations système */}
          <Card>
            <CardHeader>
              <CardTitle>Informations Système</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Date d'inscription</p>
                  <p className="text-sm font-medium">
                    {new Date(user.joinDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Dernière connexion</p>
                  <p className="text-sm font-medium">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR') : 'Jamais'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">ID Utilisateur</p>
                  <p className="text-sm font-mono">{user.id}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
