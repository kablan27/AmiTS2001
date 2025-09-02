
'use client';

import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canViewFinancialReports } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft,
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Filter,
  Eye,
  Share,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import GenerateReportDialog from '@/components/treasury/GenerateReportDialog';

async function getTreasuryReports() {
  // Cette fonction récupérerait les rapports de trésorerie depuis la base de données
  return {
    monthly: [
      {
        id: 1,
        title: 'Rapport Mensuel - Novembre 2024',
        period: '2024-11',
        type: 'MONTHLY',
        status: 'PUBLISHED',
        summary: {
          income: 890000,
          expenses: 345000,
          balance: 545000,
          transactions: 23
        },
        generatedBy: 'Marie Diabaté',
        generatedDate: '2024-12-01',
        downloadUrl: '#'
      },
      {
        id: 2,
        title: 'Rapport Mensuel - Octobre 2024',
        period: '2024-10',
        type: 'MONTHLY',
        status: 'PUBLISHED',
        summary: {
          income: 1250000,
          expenses: 567000,
          balance: 683000,
          transactions: 31
        },
        generatedBy: 'Marie Diabaté',
        generatedDate: '2024-11-01',
        downloadUrl: '#'
      }
    ],
    quarterly: [
      {
        id: 3,
        title: 'Rapport Trimestriel Q3 2024',
        period: '2024-Q3',
        type: 'QUARTERLY',
        status: 'PUBLISHED',
        summary: {
          income: 3450000,
          expenses: 1890000,
          balance: 1560000,
          transactions: 87
        },
        generatedBy: 'Marie Diabaté',
        generatedDate: '2024-10-05',
        downloadUrl: '#'
      }
    ],
    annual: [
      {
        id: 4,
        title: 'Rapport Annuel 2023',
        period: '2023',
        type: 'ANNUAL',
        status: 'PUBLISHED',
        summary: {
          income: 12500000,
          expenses: 8900000,
          balance: 3600000,
          transactions: 342
        },
        generatedBy: 'Jean Kouamé',
        generatedDate: '2024-01-15',
        downloadUrl: '#'
      }
    ]
  };
}

export default function TreasuryReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reports, setReports] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session?.user) {
      router.push('/auth/signin');
      return;
    }

    const userRole = session.user.role as any;
    const canView = canViewFinancialReports(userRole) || session.user.isSystemAdmin;

    if (!canView) {
      router.push('/dashboard?error=access_denied');
      return;
    }

    // Charger les rapports
    loadReports();
  }, [session, status, router]);

  const loadReports = async () => {
    try {
      const reportsData = await getTreasuryReports();
      setReports(reportsData);
    } catch (error) {
      console.error('Erreur lors du chargement des rapports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return <div className="flex justify-center items-center min-h-96">Chargement...</div>;
  }

  if (!session?.user || !reports) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return <Badge className="bg-green-100 text-green-800">Publié</Badge>;
      case 'DRAFT':
        return <Badge className="bg-yellow-100 text-yellow-800">Brouillon</Badge>;
      case 'IN_PROGRESS':
        return <Badge className="bg-blue-100 text-blue-800">En cours</Badge>;
      case 'ARCHIVED':
        return <Badge className="bg-gray-100 text-gray-800">Archivé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const types = {
      'MONTHLY': { label: 'Mensuel', color: 'bg-blue-100 text-blue-800' },
      'QUARTERLY': { label: 'Trimestriel', color: 'bg-purple-100 text-purple-800' },
      'ANNUAL': { label: 'Annuel', color: 'bg-orange-100 text-orange-800' }
    };
    const typeInfo = types[type as keyof typeof types] || { label: type, color: 'bg-gray-100 text-gray-800' };
    return <Badge className={typeInfo.color}>{typeInfo.label}</Badge>;
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString()} FCFA`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  interface ReportData {
    id: number;
    title: string;
    period: string;
    type: string;
    status: string;
    summary: {
      income: number;
      expenses: number;
      balance: number;
      transactions: number;
    };
    generatedBy: string;
    generatedDate: string;
    downloadUrl: string;
  }

  const allReports: ReportData[] = [
    ...reports.monthly,
    ...reports.quarterly,
    ...reports.annual
  ].sort((a, b) => new Date(b.generatedDate).getTime() - new Date(a.generatedDate).getTime());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/treasury">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la trésorerie
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rapports Financiers</h1>
            <p className="text-gray-600">Consultez et téléchargez les rapports de trésorerie</p>
          </div>
        </div>
        
        {session.user?.isSystemAdmin && (
          <GenerateReportDialog onReportGenerated={loadReports} />
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Rapports</p>
                <p className="text-2xl font-bold text-gray-900">{allReports.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Revenus (Nov)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatAmount(reports.monthly[0]?.summary.income || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingDown className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Dépenses (Nov)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatAmount(reports.monthly[0]?.summary.expenses || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Solde (Nov)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatAmount(reports.monthly[0]?.summary.balance || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs by Type */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="monthly">Mensuels</TabsTrigger>
          <TabsTrigger value="quarterly">Trimestriels</TabsTrigger>
          <TabsTrigger value="annual">Annuels</TabsTrigger>
        </TabsList>

        {/* Filters */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Input
                  placeholder="Rechercher un rapport..."
                  className="pl-4"
                />
              </div>
              <div className="flex gap-2">
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Année" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="PUBLISHED">Publié</SelectItem>
                    <SelectItem value="DRAFT">Brouillon</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value="all" className="space-y-4">
          {allReports.map((report: ReportData) => (
            <Card key={report.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {report.title}
                      </h3>
                      <div className="flex gap-2">
                        {getStatusBadge(report.status)}
                        {getTypeBadge(report.type)}
                      </div>
                    </div>

                    {/* Summary Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Revenus</div>
                        <div className="font-semibold text-green-600">
                          {formatAmount(report.summary.income)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Dépenses</div>
                        <div className="font-semibold text-red-600">
                          {formatAmount(report.summary.expenses)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Solde</div>
                        <div className={`font-semibold ${report.summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatAmount(report.summary.balance)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Transactions</div>
                        <div className="font-semibold text-blue-600">
                          {report.summary.transactions}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Période: {report.period}
                      </div>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-1" />
                        Par {report.generatedBy}
                      </div>
                      <div>
                        Généré le {formatDate(report.generatedDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex gap-2">
                    {report.status === 'PUBLISHED' && (
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Télécharger PDF
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir détails
                    </Button>
                    {session.user?.isSystemAdmin && (
                      <Button size="sm" variant="outline">
                        <Share className="h-4 w-4 mr-1" />
                        Partager
                      </Button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {report.id}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Monthly Reports */}
        <TabsContent value="monthly" className="space-y-4">
          {reports.monthly.map((report: ReportData) => (
            <Card key={report.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {report.title}
                      </h3>
                      <div className="flex gap-2">
                        {getStatusBadge(report.status)}
                        {getTypeBadge(report.type)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Revenus</div>
                        <div className="font-semibold text-green-600">
                          {formatAmount(report.summary.income)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Dépenses</div>
                        <div className="font-semibold text-red-600">
                          {formatAmount(report.summary.expenses)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Solde</div>
                        <div className={`font-semibold ${report.summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatAmount(report.summary.balance)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Transactions</div>
                        <div className="font-semibold text-blue-600">
                          {report.summary.transactions}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Période: {report.period}
                      </div>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-1" />
                        Par {report.generatedBy}
                      </div>
                      <div>
                        Généré le {formatDate(report.generatedDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex gap-2">
                    {report.status === 'PUBLISHED' && (
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Télécharger PDF
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir détails
                    </Button>
                    {session.user?.isSystemAdmin && (
                      <Button size="sm" variant="outline">
                        <Share className="h-4 w-4 mr-1" />
                        Partager
                      </Button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {report.id}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Quarterly Reports */}
        <TabsContent value="quarterly" className="space-y-4">
          {reports.quarterly.map((report: ReportData) => (
            <Card key={report.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                {/* Same content structure as above */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {report.title}
                      </h3>
                      <div className="flex gap-2">
                        {getStatusBadge(report.status)}
                        {getTypeBadge(report.type)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Revenus</div>
                        <div className="font-semibold text-green-600">
                          {formatAmount(report.summary.income)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Dépenses</div>
                        <div className="font-semibold text-red-600">
                          {formatAmount(report.summary.expenses)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Solde</div>
                        <div className={`font-semibold ${report.summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatAmount(report.summary.balance)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Transactions</div>
                        <div className="font-semibold text-blue-600">
                          {report.summary.transactions}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Période: {report.period}
                      </div>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-1" />
                        Par {report.generatedBy}
                      </div>
                      <div>
                        Généré le {formatDate(report.generatedDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex gap-2">
                    {report.status === 'PUBLISHED' && (
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Télécharger PDF
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir détails
                    </Button>
                    {session.user?.isSystemAdmin && (
                      <Button size="sm" variant="outline">
                        <Share className="h-4 w-4 mr-1" />
                        Partager
                      </Button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {report.id}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Annual Reports */}
        <TabsContent value="annual" className="space-y-4">
          {reports.annual.map((report: ReportData) => (
            <Card key={report.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {report.title}
                      </h3>
                      <div className="flex gap-2">
                        {getStatusBadge(report.status)}
                        {getTypeBadge(report.type)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Revenus</div>
                        <div className="font-semibold text-green-600">
                          {formatAmount(report.summary.income)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Dépenses</div>
                        <div className="font-semibold text-red-600">
                          {formatAmount(report.summary.expenses)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Solde</div>
                        <div className={`font-semibold ${report.summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatAmount(report.summary.balance)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Transactions</div>
                        <div className="font-semibold text-blue-600">
                          {report.summary.transactions}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Période: {report.period}
                      </div>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-1" />
                        Par {report.generatedBy}
                      </div>
                      <div>
                        Généré le {formatDate(report.generatedDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex gap-2">
                    {report.status === 'PUBLISHED' && (
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Télécharger PDF
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir détails
                    </Button>
                    {session.user?.isSystemAdmin && (
                      <Button size="sm" variant="outline">
                        <Share className="h-4 w-4 mr-1" />
                        Partager
                      </Button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {report.id}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
