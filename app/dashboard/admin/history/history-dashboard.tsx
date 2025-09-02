

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Users, 
  DollarSign, 
  FileText, 
  Plus, 
  History,
  TrendingUp,
  Archive,
  Clock
} from 'lucide-react';
import Link from 'next/link';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  isSystemAdmin?: boolean;
}

interface HistoryDashboardProps {
  user: User;
}

interface HistoryStats {
  totalMembers: number;
  foundingMembers: number;
  totalTransactions: number;
  totalEvents: number;
  totalDocuments: number;
  startDate: string;
  membersByYear: Record<string, number>;
  transactionsByYear: Record<string, number>;
}

export function HistoryDashboard({ user }: HistoryDashboardProps) {
  const [stats, setStats] = useState<HistoryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistoryStats();
  }, []);

  const fetchHistoryStats = async () => {
    try {
      const response = await fetch('/api/admin/history/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const foundationDate = new Date('2020-03-07');
  const today = new Date();
  const daysSinceFoundation = Math.floor((today.getTime() - foundationDate.getTime()) / (1000 * 3600 * 24));
  const yearsSinceFoundation = Math.floor(daysSinceFoundation / 365);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <History className="h-8 w-8 text-blue-600" />
            Historique AmiTS 2001 - INPHB
          </h1>
          <p className="text-gray-600 mt-2">
            Gestion de l'historique de l'association depuis le 7 mars 2020
            <Badge variant="outline" className="ml-3">
              {yearsSinceFoundation} ans et {daysSinceFoundation % 365} jours
            </Badge>
          </p>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Membres Total</p>
                <p className="text-3xl font-bold text-gray-900">
                  {isLoading ? '...' : stats?.totalMembers || 0}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Depuis 2020
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Transactions</p>
                <p className="text-3xl font-bold text-gray-900">
                  {isLoading ? '...' : stats?.totalTransactions || 0}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Historique complet
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Événements</p>
                <p className="text-3xl font-bold text-gray-900">
                  {isLoading ? '...' : stats?.totalEvents || 0}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Activités passées
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Documents</p>
                <p className="text-3xl font-bold text-gray-900">
                  {isLoading ? '...' : stats?.totalDocuments || 0}
                </p>
              </div>
              <FileText className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Archives
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chronologie de l'association */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Chronologie de l'association
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <div className="w-3 h-3 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h3 className="font-semibold text-blue-900">7 mars 2020</h3>
                <p className="text-blue-700">Création officielle de l'association AmiTS 2001 - INPHB</p>
                <p className="text-sm text-blue-600 mt-1">Association des Anciens de l'Institut National Polytechnique Houphouët-Boigny - Promotion TS 2001</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h3 className="font-semibold text-green-900">Aujourd'hui</h3>
                <p className="text-green-700">
                  {daysSinceFoundation} jours d'existence • {yearsSinceFoundation} années complètes
                </p>
                <p className="text-sm text-green-600 mt-1">Association active et en développement</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onglets de gestion historique */}
      <Tabs defaultValue="members" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="members">Membres</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="events">Événements</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Gestion historique des membres</CardTitle>
                <Button asChild>
                  <Link href="/dashboard/admin/history/members/import">
                    <Plus className="h-4 w-4 mr-2" />
                    Import historique
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/members/add">
                      <Users className="h-6 w-6 mb-2" />
                      Ajouter membre historique
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/founding-members">
                      <Archive className="h-6 w-6 mb-2" />
                      Membres fondateurs
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/member-timeline">
                      <TrendingUp className="h-6 w-6 mb-2" />
                      Évolution membre
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Gestion historique financière</CardTitle>
                <Button asChild>
                  <Link href="/dashboard/admin/history/transactions/import">
                    <Plus className="h-4 w-4 mr-2" />
                    Import transactions
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/transactions/add">
                      <DollarSign className="h-6 w-6 mb-2" />
                      Transaction historique
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/financial-timeline">
                      <TrendingUp className="h-6 w-6 mb-2" />
                      Évolution financière
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/treasury">
                      <Archive className="h-6 w-6 mb-2" />
                      Module trésorerie
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Événements et activités historiques</CardTitle>
                <Button asChild>
                  <Link href="/dashboard/admin/history/events/import">
                    <Plus className="h-4 w-4 mr-2" />
                    Import événements
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/events/add">
                      <Calendar className="h-6 w-6 mb-2" />
                      Événement historique
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/events/timeline">
                      <TrendingUp className="h-6 w-6 mb-2" />
                      Chronologie événements
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/events">
                      <Archive className="h-6 w-6 mb-2" />
                      Tous les événements
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Archives et documents historiques</CardTitle>
                <Button asChild>
                  <Link href="/dashboard/documents">
                    <Plus className="h-4 w-4 mr-2" />
                    Gérer documents
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/documents/founding">
                      <FileText className="h-6 w-6 mb-2" />
                      Documents fondateurs
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/admin/history/documents/archives">
                      <Archive className="h-6 w-6 mb-2" />
                      Archives complètes
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex-col">
                    <Link href="/dashboard/documents">
                      <TrendingUp className="h-6 w-6 mb-2" />
                      Tous les documents
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

