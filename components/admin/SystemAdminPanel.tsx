
'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Users,
  Shield,
  Database,
  Settings,
  AlertTriangle,
  Activity,
  UserCheck,
  UserX,
  Eye,
  BarChart3,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getRoleBadgeColor, translateRole } from '@/lib/utils';
import BulkActiveMemberUpdate from '../BulkActiveMemberUpdate';

interface SystemStats {
  totalUsers: number;
  totalMembers: number;
  pendingValidations: number;
  totalTransactions: number;
  totalAmount: number;
  activeEvents: number;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  memberStatus?: string;
  isValidMember: boolean;
  isSystemAdmin: boolean;
  joinDate: string;
  lastLogin?: string;
}

export default function SystemAdminPanel() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [resettingPasswords, setResettingPasswords] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (session?.user?.isSystemAdmin) {
      fetchSystemData();
    }
  }, [session]);

  const fetchSystemData = async () => {
    try {
      setLoading(true);
      
      // Récupérer les statistiques système
      const statsResponse = await fetch('/api/admin/system/stats');
      const statsData = await statsResponse.json();
      setStats(statsData);

      // Récupérer la liste des utilisateurs
      const usersResponse = await fetch('/api/admin/system/users');
      const usersData = await usersResponse.json();
      setUsers(usersData);

      // Récupérer les utilisateurs en attente de validation
      const pendingResponse = await fetch('/api/admin/system/pending-users');
      const pendingData = await pendingResponse.json();
      setPendingUsers(pendingData);

    } catch (error) {
      console.error('Erreur lors du chargement des données système:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateUser = async (userId: string, action: 'approve' | 'reject') => {
    try {
      const response = await fetch(`/api/admin/system/validate-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action }),
      });

      if (response.ok) {
        await fetchSystemData(); // Recharger les données
      }
    } catch (error) {
      console.error('Erreur lors de la validation:', error);
    }
  };

  const resetUserPassword = async (userId: string, userFullName: string, userEmail: string) => {
    try {
      // Ajouter l'utilisateur à la liste des réinitialisations en cours
      setResettingPasswords(prev => new Set(prev).add(userId));
      
      toast.loading(`Réinitialisation du mot de passe en cours pour ${userFullName}...`, {
        id: `reset-${userId}`
      });

      const response = await fetch('/api/admin/system/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.message || `Lien de réinitialisation envoyé à ${userFullName}`, {
          id: `reset-${userId}`,
          duration: 5000
        });
      } else {
        throw new Error(data.error || 'Erreur lors de la réinitialisation');
      }
    } catch (error: any) {
      console.error('Erreur lors de la réinitialisation:', error);
      toast.error(error.message || 'Erreur lors de la réinitialisation du mot de passe', {
        id: `reset-${userId}`
      });
    } finally {
      // Retirer l'utilisateur de la liste des réinitialisations en cours
      setResettingPasswords(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };



  // Vérifier si l'utilisateur est un admin système
  if (!session?.user?.isSystemAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-red-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Accès Refusé</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas les permissions d'administrateur système requises pour accéder à cette page.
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
          <p>Chargement du panneau d'administration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-6 h-6 text-purple-600" />
        <h1 className="text-2xl font-bold">Administration Système</h1>
        <Badge variant="secondary" className="bg-purple-100 text-purple-800">
          Administrateur Système
        </Badge>
      </div>

      {/* Statistiques système */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalMembers} membres validés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Validations Pendantes</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pendingValidations}</div>
              <p className="text-xs text-muted-foreground">
                Candidatures en attente
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transactions</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransactions}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalAmount.toLocaleString()} FCFA
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            Validations Pendantes ({pendingUsers.length})
          </TabsTrigger>
          <TabsTrigger value="users">
            Tous les Utilisateurs ({users.length})
          </TabsTrigger>
          <TabsTrigger value="members">
            Membres Actifs
          </TabsTrigger>
          <TabsTrigger value="settings">
            Paramètres Système
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Utilisateurs en Attente de Validation</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingUsers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucun utilisateur en attente de validation
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Date d'inscription</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.firstName} {user.lastName}</div>
                            <Badge variant="outline" className={getRoleBadgeColor(user.role)}>
                              {translateRole(user.role)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{new Date(user.joinDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2 flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => validateUser(user.id, 'approve')}
                            >
                              <UserCheck className="w-4 h-4 mr-1" />
                              Valider
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => validateUser(user.id, 'reject')}
                            >
                              <UserX className="w-4 h-4 mr-1" />
                              Rejeter
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => resetUserPassword(
                                user.id,
                                `${user.firstName} ${user.lastName}`,
                                user.email
                              )}
                              disabled={resettingPasswords.has(user.id)}
                              className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                              title="Réinitialiser le mot de passe"
                            >
                              {resettingPasswords.has(user.id) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <KeyRound className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tous les Utilisateurs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Dernière Connexion</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.firstName} {user.lastName}</div>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getRoleBadgeColor(user.role)}>
                          {translateRole(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.isValidMember || user.isSystemAdmin ? "default" : "secondary"}>
                          {user.isSystemAdmin ? 'Admin Système' : 
                           user.isValidMember ? 'Validé' : 'En attente'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Jamais'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.location.href = `/dashboard/admin/system/user/${user.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Voir
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => resetUserPassword(
                              user.id,
                              `${user.firstName} ${user.lastName}`,
                              user.email
                            )}
                            disabled={resettingPasswords.has(user.id)}
                            className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                          >
                            {resettingPasswords.has(user.id) ? (
                              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                              <KeyRound className="w-4 h-4 mr-1" />
                            )}
                            {resettingPasswords.has(user.id) ? 'Envoi...' : 'Reset MDP'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Gestion des Membres Actifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Cette section permet de gérer automatiquement et manuellement le statut de "membre actif" 
                  selon les critères définis dans les statuts de l'association AmiTS 2001 - INPHB.
                </p>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Critères d'évaluation automatique :</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Période probatoire terminée (6 mois minimum)</li>
                    <li>• Cotisations trimestrielles à jour (10 000 CFA / trimestre)</li>
                    <li>• Cotisations exceptionnelles à jour</li>
                    <li>• Participation active aux activités (90 derniers jours)</li>
                    <li>• Dans la période de grâce (1 an maximum d'inactivité)</li>
                  </ul>
                </div>
                
                <BulkActiveMemberUpdate />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres Système</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Validation automatique</h4>
                    <p className="text-sm text-muted-foreground">
                      Valider automatiquement les nouveaux membres
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-gray-600">
                    Configuration manuelle
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Sauvegarde automatique</h4>
                    <p className="text-sm text-muted-foreground">
                      Configuration des sauvegardes de base de données
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-gray-600">
                    Configuration manuelle
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Notifications système</h4>
                    <p className="text-sm text-muted-foreground">
                      Gérer les notifications administratives
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-gray-600">
                    Configuration manuelle
                  </Badge>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Settings className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-800 mb-1">Configuration actuelle</h4>
                    <p className="text-sm text-blue-700">
                      Ces paramètres sont actuellement gérés manuellement par l'administrateur système. 
                      Les validations se font via les onglets ci-dessus, les sauvegardes sont automatiques 
                      au niveau de la base de données, et les notifications sont disponibles dans le module 
                      "Notifications".
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
