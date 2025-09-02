
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  Users, 
  Calendar, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';
import Link from 'next/link';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  memberStatus?: string;
}

interface DashboardStats {
  treasury: {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    pendingTransactions: number;
    generatedReceipts: number;
  };
  members: {
    totalMembers: number;
    activeMembers: number;
    newMembers: number;
  };
  events: {
    upcomingEvents: number;
    totalEvents: number;
  };
  recentActivities: {
    transactions: Array<{
      id: string;
      type: string;
      amount: number;
      description: string | null;
      paidDate: string | null;
      userName: string | null;
    }>;
    nextEvent: {
      id: string;
      title: string;
      date: string;
    } | null;
    overdueCotisationsCount: number;
  };
}

interface DashboardOverviewProps {
  user: User;
}

// Helper functions
const getTransactionTypeLabel = (type: string): string => {
  const labels: { [key: string]: string } = {
    ADHESION_COTISATION: 'Cotisation d\'adhésion',
    QUARTERLY_COTISATION: 'Cotisation trimestrielle',
    EXCEPTIONAL_COTISATION: 'Cotisation exceptionnelle',
    DONATION: 'Donation',
    EXPENSE: 'Dépense',
    FINANCIAL_AID: 'Aide financière',
  };
  return labels[type] || type;
};

const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) {
    return 'Il y a quelques minutes';
  } else if (diffInHours < 24) {
    return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;
  } else if (diffInDays < 7) {
    return `Il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;
  } else {
    return date.toLocaleDateString('fr-FR');
  }
};

export function DashboardOverview({ user }: DashboardOverviewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const displayName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim();

  const quickActions = [
    {
      title: 'Nouvelle Transaction',
      description: 'Enregistrer une cotisation ou dépense',
      href: '/dashboard/treasury/new-transaction',
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Voir Trésorerie',
      description: 'Consulter les finances et générer des reçus',
      href: '/dashboard/treasury',
      icon: TrendingUp,
      color: 'bg-blue-500',
    },
    {
      title: 'Gérer Événements',
      description: 'Planifier une nouvelle activité',
      href: '/dashboard/events',
      icon: Calendar,
      color: 'bg-purple-500',
    },
    {
      title: 'Documents',
      description: 'Accéder aux documents officiels',
      href: '/dashboard/documents',
      icon: FileText,
      color: 'bg-orange-500',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {displayName || 'Membre'} 👋
          </h1>
          <p className="text-gray-600">
            Bienvenue dans votre espace AmiTS 2001 - INPHB
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Votre rôle</p>
          <p className="text-sm font-medium text-blue-600">
            {user?.role} • {user?.memberStatus}
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-full">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Solde Total</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.treasury?.totalBalance?.toLocaleString('fr-FR') || '0'} FCFA
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-full">
                <ArrowUpRight className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Recettes du mois</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.treasury?.monthlyIncome?.toLocaleString('fr-FR') || '0'} FCFA
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-full">
                <ArrowDownRight className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Dépenses du mois</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.treasury?.monthlyExpenses?.toLocaleString('fr-FR') || '0'} FCFA
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-full">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Membres Actifs</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.members?.activeMembers || 0}
                  </p>
                  <p className="text-sm text-gray-500 ml-1">
                    / {stats?.members?.totalMembers || 0}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
            <CardDescription>
              Raccourcis vers les fonctionnalités principales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action, index) => (
              <Link key={index} href={action.href}>
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto p-4 hover:bg-gray-50"
                >
                  <div className={`p-2 rounded-lg ${action.color} mr-4`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-sm text-gray-500">{action.description}</div>
                  </div>
                </Button>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activités Récentes</CardTitle>
            <CardDescription>
              Dernières transactions et événements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Recent Transactions */}
              {stats?.recentActivities?.transactions?.slice(0, 2).map((transaction, index) => (
                <div key={transaction.id} className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-full">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {transaction.description || getTransactionTypeLabel(transaction.type)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {transaction.paidDate 
                        ? formatRelativeTime(new Date(transaction.paidDate))
                        : 'Date inconnue'
                      }
                    </p>
                  </div>
                  <p className="text-sm font-medium text-green-600">
                    +{transaction.amount.toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
              ))}
              
              {/* Next Event */}
              {stats?.recentActivities?.nextEvent && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Calendar className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{stats.recentActivities.nextEvent.title}</p>
                    <p className="text-xs text-gray-500">
                      Le {new Date(stats.recentActivities.nextEvent.date).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Overdue Cotisations */}
              {(stats?.recentActivities?.overdueCotisationsCount || 0) > 0 && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-full">
                    <Clock className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Cotisations en retard</p>
                    <p className="text-xs text-gray-500">
                      {stats?.recentActivities?.overdueCotisationsCount} membre{(stats?.recentActivities?.overdueCotisationsCount || 0) > 1 ? 's' : ''} concerné{(stats?.recentActivities?.overdueCotisationsCount || 0) > 1 ? 's' : ''}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/dashboard/treasury">Voir</Link>
                  </Button>
                </div>
              )}

              {/* Fallback when no activities */}
              {(!stats?.recentActivities?.transactions?.length && 
                !stats?.recentActivities?.nextEvent && 
                !stats?.recentActivities?.overdueCotisationsCount && 
                stats?.recentActivities) && (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">Aucune activité récente</p>
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard/treasury">
                  Voir toutes les transactions
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Priority Module - Treasury */}
      <Card className="border-2 border-blue-200 bg-blue-50/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-6 w-6 text-blue-600" />
                Module Trésorerie
                <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                  Prioritaire
                </span>
              </CardTitle>
              <CardDescription>
                Gestion complète des finances de l'association
              </CardDescription>
            </div>
            <Button asChild>
              <Link href="/dashboard/treasury">
                Accéder au module
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium">Transactions en attente</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.treasury?.pendingTransactions || 0}
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Taux de cotisation</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.members?.activeMembers && stats?.members?.totalMembers
                  ? Math.round((stats.members.activeMembers / stats.members.totalMembers) * 100)
                  : 0}%
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Reçus générés</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.treasury?.generatedReceipts || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
