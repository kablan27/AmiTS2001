
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Plus,
  Download,
  Search,
  Filter,
  Calendar,
  Receipt,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { canManageFinances } from '@/lib/permissions';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  memberStatus?: string;
}

interface Transaction {
  id: string;
  type: string;
  status: string;
  amount: number;
  description: string | null;
  reference: string;
  fiscalYear: string;
  quarter?: string | null;
  transactionDate: string;
  paidDate?: string | null;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  receipt?: {
    id: string;
    receiptNumber: string;
  } | null;
}

interface TreasuryStats {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  pendingTransactions: number;
  totalTransactions: number;
  currentMonthTransactions: number;
}

interface TreasuryDashboardProps {
  user: User;
}

export function TreasuryDashboard({ user }: TreasuryDashboardProps) {
  const [stats, setStats] = useState<TreasuryStats | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const userRole = user?.role as any;
  const canManage = canManageFinances(userRole);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsResponse, transactionsResponse] = await Promise.all([
        fetch('/api/treasury/stats'),
        fetch('/api/treasury/transactions')
      ]);

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        setTransactions(transactionsData?.transactions || []);
      }
    } catch (error) {
      console.error('Error fetching treasury data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      'ADHESION_COTISATION': 'Cotisation adhésion',
      'QUARTERLY_COTISATION': 'Cotisation trimestrielle',
      'EXCEPTIONAL_COTISATION': 'Cotisation exceptionnelle',
      'DONATION': 'Don',
      'EXPENSE': 'Dépense',
      'FINANCIAL_AID': 'Aide financière',
    };
    return types[type] || type;
  };

  const getTransactionStatusBadge = (status: string) => {
    const statusConfig = {
      'PENDING': { label: 'En attente', variant: 'secondary' as const, icon: Clock },
      'COMPLETED': { label: 'Complétée', variant: 'default' as const, icon: CheckCircle },
      'CANCELLED': { label: 'Annulée', variant: 'destructive' as const, icon: AlertCircle },
      'REFUNDED': { label: 'Remboursée', variant: 'outline' as const, icon: RefreshCw },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['PENDING'];
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <config.icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const filteredTransactions = transactions?.filter((transaction) => {
    const matchesSearch = 
      transaction?.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction?.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction?.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction?.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || transaction?.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  }) || [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Module Trésorerie</h1>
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="h-8 w-8 text-blue-600" />
            Module Trésorerie
            <Badge className="bg-blue-100 text-blue-800">Prioritaire</Badge>
          </h1>
          <p className="text-gray-600 mt-1">
            Gestion complète des finances de l'association
          </p>
        </div>
        
        {canManage && (
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/dashboard/treasury/reports">
                <Download className="h-4 w-4 mr-2" />
                Rapports
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/treasury/new-transaction">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle Transaction
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Financial Overview */}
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
                    {stats?.totalBalance?.toLocaleString('fr-FR') || '0'} FCFA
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
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Recettes du mois</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.monthlyIncome?.toLocaleString('fr-FR') || '0'} FCFA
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
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">Dépenses du mois</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.monthlyExpenses?.toLocaleString('fr-FR') || '0'} FCFA
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-full">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.pendingTransactions || 0}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transactions Récentes</CardTitle>
              <CardDescription>
                Historique des cotisations, dons et dépenses
              </CardDescription>
            </div>
            <Button variant="outline" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher par membre, référence ou description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="PENDING">En attente</option>
              <option value="COMPLETED">Complétées</option>
              <option value="CANCELLED">Annulées</option>
            </select>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Membre / Référence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Montant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      Aucune transaction trouvée
                    </td>
                  </tr>
                ) : (
                  filteredTransactions?.map((transaction) => (
                    <tr key={transaction?.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {transaction?.user?.firstName} {transaction?.user?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {transaction?.reference}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {getTransactionTypeLabel(transaction?.type)}
                        </div>
                        {transaction?.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {transaction.description}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-medium ${
                          ['EXPENSE', 'FINANCIAL_AID'].includes(transaction?.type)
                            ? 'text-red-600' 
                            : 'text-green-600'
                        }`}>
                          {['EXPENSE', 'FINANCIAL_AID'].includes(transaction?.type) ? '-' : '+'}
                          {transaction?.amount?.toLocaleString('fr-FR')} FCFA
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getTransactionStatusBadge(transaction?.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {transaction?.transactionDate 
                          ? new Date(transaction.transactionDate).toLocaleDateString('fr-FR')
                          : 'N/A'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {transaction?.receipt && (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/dashboard/treasury/receipt/${transaction.receipt.id}`}>
                                <Receipt className="h-4 w-4" />
                              </Link>
                            </Button>
                          )}
                          {canManage && (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/dashboard/treasury/transaction/${transaction.id}`}>
                                Détails
                              </Link>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredTransactions?.length > 0 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-700">
                {filteredTransactions.length} transaction(s) affichée(s)
              </p>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled>
                  Précédent
                </Button>
                <Button variant="outline" size="sm" disabled>
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
