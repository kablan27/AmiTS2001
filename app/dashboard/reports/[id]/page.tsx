
'use client';

import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { canViewFinancialReports } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeft,
  Download,
  Calendar,
  Users,
  FileText,
  Eye,
  Share,
  Loader2,
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Activity
} from 'lucide-react';

// Fonction pour récupérer un rapport spécifique
async function getReportById(id: string) {
  // Dans un vrai projet, ceci ferait un appel API
  const allReports = [
    {
      id: 1,
      title: 'Rapport Financier Mensuel - Octobre 2024',
      type: 'MONTHLY',
      period: '2024-10',
      status: 'PUBLISHED',
      summary: {
        totalRevenue: 2450000,
        totalExpenses: 1890000,
        netIncome: 560000,
        transactionCount: 45
      },
      generatedBy: 'Marie Diabaté',
      generatedDate: '2024-11-01',
      description: 'Rapport détaillé des activités financières du mois d\'octobre 2024',
      content: {
        introduction: 'Ce rapport présente l\'analyse financière détaillée pour le mois d\'octobre 2024...',
        keyFindings: [
          'Augmentation de 15% des revenus par rapport au mois précédent',
          'Réduction de 8% des dépenses opérationnelles',
          'Amélioration significative de la trésorerie',
          'Nouveaux partenariats financiers établis'
        ],
        charts: {
          revenueEvolution: [
            { month: 'Juin', value: 1800000 },
            { month: 'Juillet', value: 2100000 },
            { month: 'Août', value: 1950000 },
            { month: 'Septembre', value: 2200000 },
            { month: 'Octobre', value: 2450000 }
          ],
          expenseCategories: [
            { category: 'Personnel', amount: 850000, percentage: 45 },
            { category: 'Équipement', amount: 378000, percentage: 20 },
            { category: 'Formation', amount: 283500, percentage: 15 },
            { category: 'Administration', amount: 189000, percentage: 10 },
            { category: 'Autres', amount: 189500, percentage: 10 }
          ]
        }
      }
    },
    {
      id: 2,
      title: 'Rapport Trimestriel Q3 2024',
      type: 'QUARTERLY',
      period: '2024-Q3',
      status: 'PUBLISHED',
      summary: {
        totalRevenue: 7200000,
        totalExpenses: 5400000,
        netIncome: 1800000,
        transactionCount: 134
      },
      generatedBy: 'Marie Diabaté',
      generatedDate: '2024-10-05',
      description: 'Analyse trimestrielle des finances de l\'association',
      content: {
        introduction: 'Analyse complète des performances financières du troisième trimestre 2024...',
        keyFindings: [
          'Croissance soutenue des revenus (+22% vs Q2)',
          'Maîtrise des coûts opérationnels',
          'Diversification réussie des sources de revenus',
          'Renforcement des réserves financières'
        ]
      }
    },
    {
      id: 4,
      title: 'Rapport Membres - Novembre 2024',
      type: 'MEMBERSHIP',
      period: '2024-11',
      status: 'DRAFT',
      summary: {
        totalMembers: 245,
        activeMembers: 198,
        newMembers: 12,
        pendingValidations: 8
      },
      generatedBy: 'Koffi Assoumou',
      generatedDate: '2024-11-15',
      description: 'État des membres et des adhésions',
      content: {
        introduction: 'Analyse détaillée de l\'évolution de la communauté des membres en novembre 2024...',
        keyFindings: [
          'Taux de rétention des membres à 89%',
          'Augmentation de 12 nouveaux membres ce mois-ci',
          '8 candidatures en cours de validation',
          'Forte participation aux événements récents'
        ]
      }
    }
  ];
  
  return allReports.find(report => report.id === parseInt(id));
}

export default function ReportDetailsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      router.push('/auth/signin');
      return;
    }

    loadReport();
  }, [session, status, router, params?.id]);

  const loadReport = async () => {
    try {
      const reportData = await getReportById(params?.id as string);
      if (!reportData) {
        toast.error('Rapport non trouvé');
        router.push('/dashboard/reports');
        return;
      }
      setReport(reportData);
    } catch (error) {
      console.error('Erreur lors du chargement du rapport:', error);
      toast.error('Erreur lors du chargement du rapport');
      router.push('/dashboard/reports');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    setIsDownloading(true);
    
    try {
      // Simulation du téléchargement
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success(`Rapport "${report.title}" téléchargé avec succès`);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast.error('Erreur lors du téléchargement du rapport');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareReport = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('Lien du rapport copié dans le presse-papiers');
    }).catch(() => {
      toast.error('Erreur lors de la copie du lien');
    });
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    return null;
  }

  if (!report) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Rapport non trouvé</h3>
          <p className="text-gray-600 mb-4">Le rapport demandé n'existe pas ou n'est plus disponible.</p>
          <Button onClick={() => router.push('/dashboard/reports')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux rapports
          </Button>
        </div>
      </div>
    );
  }

  // Vérifier les permissions pour voir les rapports financiers
  const userRole = session.user?.role as any;
  const canViewFinancials = canViewFinancialReports(userRole) || session.user?.isSystemAdmin;
  
  if (report.type === 'MONTHLY' || report.type === 'QUARTERLY' || report.type === 'ANNUAL') {
    if (!canViewFinancials) {
      return (
        <div className="flex justify-center items-center min-h-96">
          <div className="text-center">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Accès restreint</h3>
            <p className="text-gray-600 mb-4">
              Vous n'avez pas les permissions nécessaires pour consulter ce rapport financier.
            </p>
            <Button onClick={() => router.push('/dashboard/reports')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux rapports
            </Button>
          </div>
        </div>
      );
    }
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
      'ANNUAL': { label: 'Annuel', color: 'bg-orange-100 text-orange-800' },
      'MEMBERSHIP': { label: 'Adhésions', color: 'bg-green-100 text-green-800' },
      'ACTIVITIES': { label: 'Activités', color: 'bg-pink-100 text-pink-800' }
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

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => router.push('/dashboard/reports')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{report.title}</h1>
              <div className="flex gap-2">
                {getStatusBadge(report.status)}
                {getTypeBadge(report.type)}
              </div>
            </div>
            <p className="text-gray-600">{report.description}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {report.status === 'PUBLISHED' && (
            <Button 
              variant="outline"
              onClick={handleDownloadReport}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Télécharger PDF
            </Button>
          )}
          {session.user?.isSystemAdmin && (
            <Button variant="outline" onClick={handleShareReport}>
              <Share className="h-4 w-4 mr-2" />
              Partager
            </Button>
          )}
        </div>
      </div>

      {/* Métadonnées du rapport */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Période</p>
                <p className="font-medium">{report.period}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Généré par</p>
                <p className="font-medium">{report.generatedBy}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <FileText className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Date de génération</p>
                <p className="font-medium">{formatDate(report.generatedDate)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contenu principal */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summary">Résumé</TabsTrigger>
          <TabsTrigger value="details">Détails</TabsTrigger>
          <TabsTrigger value="analytics">Analyses</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-6">
          {/* Métriques clés */}
          {report.summary && 'totalRevenue' in report.summary && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Résumé Financier
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Revenus</div>
                    <div className="text-2xl font-bold text-green-600">
                      {formatAmount(report.summary.totalRevenue)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Dépenses</div>
                    <div className="text-2xl font-bold text-red-600">
                      {formatAmount(report.summary.totalExpenses)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Bénéfice</div>
                    <div className={`text-2xl font-bold ${report.summary.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatAmount(report.summary.netIncome)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Transactions</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {report.summary.transactionCount}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {report.summary && 'totalMembers' in report.summary && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Résumé Membres
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Total Membres</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {report.summary.totalMembers}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Actifs</div>
                    <div className="text-2xl font-bold text-green-600">
                      {report.summary.activeMembers}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Nouveaux</div>
                    <div className="text-2xl font-bold text-purple-600">
                      {report.summary.newMembers}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">En attente</div>
                    <div className="text-2xl font-bold text-orange-600">
                      {report.summary.pendingValidations}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Points clés */}
          {report.content?.keyFindings && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Points Clés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {report.content.keyFindings.map((finding: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3" />
                      <span className="text-gray-700">{finding}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contenu détaillé</CardTitle>
            </CardHeader>
            <CardContent>
              {report.content?.introduction ? (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed mb-4">
                    {report.content.introduction}
                  </p>
                  
                  {/* Graphiques simulés */}
                  {report.content?.charts?.revenueEvolution && (
                    <div className="mt-8">
                      <h4 className="text-lg font-semibold mb-4">Évolution des revenus</h4>
                      <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="text-center text-gray-600">
                          <BarChart3 className="h-16 w-16 mx-auto mb-4" />
                          <p>Graphique d'évolution des revenus</p>
                          <p className="text-sm">(Fonctionnalité à implémenter avec une bibliothèque de graphiques)</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {report.content?.charts?.expenseCategories && (
                    <div className="mt-8">
                      <h4 className="text-lg font-semibold mb-4">Répartition des dépenses</h4>
                      <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="text-center text-gray-600">
                          <PieChart className="h-16 w-16 mx-auto mb-4" />
                          <p>Graphique de répartition des dépenses</p>
                          <p className="text-sm">(Fonctionnalité à implémenter avec une bibliothèque de graphiques)</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Contenu détaillé non disponible pour ce rapport.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Analyses avancées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Analyses en développement
                </h3>
                <p className="text-gray-600 mb-4">
                  Les analyses avancées et visualisations détaillées seront disponibles prochainement.
                </p>
                <Button variant="outline">
                  Être notifié des mises à jour
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
