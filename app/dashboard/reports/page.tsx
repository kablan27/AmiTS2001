
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { canViewFinancialReports } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { 
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  FileText,
  Filter,
  Eye,
  Share,
  Loader2,
  UserCheck,
  UserX,
  CheckCircle,
  Gift,
  Edit,
  Trash2
} from 'lucide-react';

export default function ReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingReports, setDownloadingReports] = useState<Set<string>>(new Set());
  const [deletingReports, setDeletingReports] = useState<Set<string>>(new Set());
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportType, setReportType] = useState('');
  const [reportPeriod, setReportPeriod] = useState('');
  const [editingReport, setEditingReport] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    type: '',
    period: '',
    status: ''
  });

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      router.push('/auth/signin');
      return;
    }

    // Charger les rapports
    loadReports();
  }, [session, status, router]);

  const loadReports = async () => {
    try {
      console.log('🔄 Chargement des rapports depuis l\'API...');
      const response = await fetch('/api/reports');
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des rapports');
      }
      
      const data = await response.json();
      console.log('✅ Données reçues:', data);
      
      setReports(data.reports || []);
      setStats(data.stats || {
        totalReports: 0,
        publishedReports: 0,
        currentMonthReports: 0,
        totalDownloads: 0
      });
    } catch (error) {
      console.error('❌ Erreur lors du chargement des rapports:', error);
      toast.error('Erreur lors du chargement des rapports');
      setReports([]);
      setStats({
        totalReports: 0,
        publishedReports: 0,
        currentMonthReports: 0,
        totalDownloads: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditReport = (report: any) => {
    setEditingReport(report);
    setEditForm({
      title: report.title,
      type: report.type,
      period: report.period,
      status: report.status
    });
    setShowEditDialog(true);
  };

  const handleUpdateReport = async () => {
    if (!editingReport) return;

    try {
      console.log('🔧 Mise à jour du rapport:', editingReport.id, editForm);
      
      const response = await fetch(`/api/reports/${editingReport.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour');
      }

      toast.success('Rapport modifié avec succès');
      setShowEditDialog(false);
      setEditingReport(null);
      await loadReports(); // Recharger la liste
    } catch (error: any) {
      console.error('❌ Erreur lors de la mise à jour:', error);
      toast.error(error.message || 'Erreur lors de la modification du rapport');
    }
  };

  const handleDeleteReport = async (reportId: string, reportTitle: string) => {
    setDeletingReports(prev => new Set([...prev, reportId]));

    try {
      console.log('🗑️ Suppression du rapport:', reportId);
      
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }

      toast.success(`Rapport "${reportTitle}" supprimé avec succès`);
      await loadReports(); // Recharger la liste
    } catch (error: any) {
      console.error('❌ Erreur lors de la suppression:', error);
      toast.error(error.message || 'Erreur lors de la suppression du rapport');
    } finally {
      setDeletingReports(prev => {
        const newSet = new Set(prev);
        newSet.delete(reportId);
        return newSet;
      });
    }
  };

  const generatePDFContent = (report: any) => {
    // Génération du contenu HTML pour le PDF
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${report.title}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 40px;
          color: #333;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #0066cc;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .title {
          font-size: 24px;
          font-weight: bold;
          color: #0066cc;
          margin-bottom: 10px;
        }
        .subtitle {
          font-size: 14px;
          color: #666;
        }
        .section {
          margin-bottom: 25px;
        }
        .section-title {
          font-size: 18px;
          font-weight: bold;
          color: #0066cc;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
          margin-bottom: 15px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }
        .info-card {
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 5px;
          padding: 15px;
        }
        .info-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
          margin-bottom: 5px;
        }
        .info-value {
          font-size: 16px;
          font-weight: bold;
          color: #333;
        }
        .amount {
          font-size: 18px;
        }
        .positive {
          color: #28a745;
        }
        .negative {
          color: #dc3545;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          font-size: 12px;
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">AmiTS 2001 - INPHB - INPHB</div>
        <div class="subtitle">Association des Ingénieurs et Techniciens Supérieurs</div>
      </div>

      <div class="section">
        <div class="section-title">Informations du Rapport</div>
        <div class="info-grid">
          <div class="info-card">
            <div class="info-label">Titre</div>
            <div class="info-value">${report.title}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Période</div>
            <div class="info-value">${report.period}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Généré par</div>
            <div class="info-value">${report.generatedBy}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Date de génération</div>
            <div class="info-value">${new Date(report.generatedDate).toLocaleDateString('fr-FR')}</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Description</div>
        <p>${report.description}</p>
      </div>

      ${report.summary && 'totalRevenue' in report.summary ? `
      <div class="section">
        <div class="section-title">Résumé Financier</div>
        <div class="info-grid">
          <div class="info-card">
            <div class="info-label">Revenus Totaux</div>
            <div class="info-value amount positive">${report.summary.totalRevenue.toLocaleString()} FCFA</div>
          </div>
          <div class="info-card">
            <div class="info-label">Dépenses Totales</div>
            <div class="info-value amount negative">${report.summary.totalExpenses.toLocaleString()} FCFA</div>
          </div>
          <div class="info-card">
            <div class="info-label">Résultat Net</div>
            <div class="info-value amount ${report.summary.netIncome >= 0 ? 'positive' : 'negative'}">${report.summary.netIncome.toLocaleString()} FCFA</div>
          </div>
          <div class="info-card">
            <div class="info-label">Nombre de Transactions</div>
            <div class="info-value">${report.summary.transactionCount}</div>
          </div>
        </div>
      </div>
      ` : ''}

      ${report.summary && 'totalMembers' in report.summary ? `
      <div class="section">
        <div class="section-title">Résumé des Adhésions</div>
        <div class="info-grid">
          <div class="info-card">
            <div class="info-label">Total des Membres</div>
            <div class="info-value">${report.summary.totalMembers}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Membres Actifs</div>
            <div class="info-value">${report.summary.activeMembers}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Nouveaux Membres</div>
            <div class="info-value">${report.summary.newMembers}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Validations en Attente</div>
            <div class="info-value">${report.summary.pendingValidations}</div>
          </div>
        </div>
      </div>
      ` : ''}

      ${report.summary && 'eventsOrganized' in report.summary ? `
      <div class="section">
        <div class="section-title">Résumé des Activités</div>
        <div class="info-grid">
          <div class="info-card">
            <div class="info-label">Événements Organisés</div>
            <div class="info-value">${report.summary.eventsOrganized}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Total Participants</div>
            <div class="info-value">${report.summary.totalParticipants}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Documents Publiés</div>
            <div class="info-value">${report.summary.documentsPublished}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Aides Distribuées</div>
            <div class="info-value">${report.summary.aidsDistributed}</div>
          </div>
        </div>
      </div>
      ` : ''}

      <div class="footer">
        <p>Document généré automatiquement par le système AmiTS 2001 - INPHB</p>
        <p>Date d'impression: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
      </div>
    </body>
    </html>
    `;
    
    return htmlContent;
  };

  const handleDownloadReport = async (reportId: string, reportTitle: string) => {
    setDownloadingReports(prev => new Set([...prev, reportId]));
    
    try {
      // Trouver le rapport dans les données
      const report = reports.find(r => r.id === reportId);
      if (!report) {
        throw new Error('Rapport non trouvé');
      }

      // Enregistrer le téléchargement dans la base de données
      console.log('📥 Enregistrement du téléchargement...');
      const downloadResponse = await fetch(`/api/reports/${reportId}/download`, {
        method: 'POST'
      });

      if (downloadResponse.ok) {
        const downloadResult = await downloadResponse.json();
        console.log('✅ Téléchargement enregistré:', downloadResult);
        
        // Recharger les statistiques pour mettre à jour le compteur
        await loadReports();
      } else {
        console.warn('⚠️ Impossible d\'enregistrer le téléchargement, mais on continue');
      }

      // Génération du contenu HTML
      const htmlContent = generatePDFContent(report);

      // Créer un blob avec le contenu HTML
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      
      // Créer une URL temporaire pour le blob
      const url = window.URL.createObjectURL(blob);
      
      // Créer un lien temporaire et déclencher le téléchargement
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Nettoyer l'URL temporaire
      window.URL.revokeObjectURL(url);
      
      // Alternative : ouvrir dans une nouvelle fenêtre pour impression/sauvegarde en PDF
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        
        // Attendre que la page soit chargée puis déclencher l'impression
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
      
      toast.success(`Rapport "${reportTitle}" téléchargé avec succès`);
    } catch (error) {
      console.error('❌ Erreur lors du téléchargement:', error);
      toast.error('Erreur lors de la génération du rapport');
    } finally {
      setDownloadingReports(prev => {
        const newSet = new Set(prev);
        newSet.delete(reportId);
        return newSet;
      });
    }
  };

  const handleViewDetails = (reportId: string) => {
    router.push(`/dashboard/reports/${reportId}`);
  };

  const handleShareReport = (reportId: string, reportTitle: string) => {
    // Copier le lien dans le presse-papiers
    const shareUrl = `${window.location.origin}/dashboard/reports/${reportId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('Lien du rapport copié dans le presse-papiers');
    }).catch(() => {
      toast.error('Erreur lors de la copie du lien');
    });
  };

  const handleGenerateReport = async () => {
    if (!reportType || !reportPeriod) {
      toast.error('Veuillez sélectionner le type de rapport et la période');
      return;
    }

    setGeneratingReport(true);

    try {
      // Créer un titre basé sur le type et la période
      const typeLabels: Record<string, string> = {
        'financial-monthly': 'Rapport Financier Mensuel',
        'financial-quarterly': 'Rapport Financier Trimestriel', 
        'financial-annual': 'Rapport Financier Annuel',
        'membership': 'Rapport des Membres',
        'activities': 'Rapport d\'Activités'
      };
      
      const periodLabels: Record<string, string> = {
        'current-month': new Date().toISOString().slice(0, 7),
        'last-month': new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7),
        'current-quarter': `Q${Math.floor(new Date().getMonth() / 3) + 1} ${new Date().getFullYear()}`,
        'last-quarter': `Q${Math.floor((new Date().getMonth() - 3) / 3) + 1} ${new Date().getFullYear()}`,
        'current-year': new Date().getFullYear().toString(),
        'last-year': (new Date().getFullYear() - 1).toString()
      };

      const title = `${typeLabels[reportType]} - ${periodLabels[reportPeriod]}`;
      
      // Appeler l'API pour créer le rapport
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          type: reportType.includes('financial') ? 'MONTHLY' : 'CUSTOM',
          period: periodLabels[reportPeriod],
          data: { generationType: reportType, periodType: reportPeriod }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la génération du rapport');
      }

      const result = await response.json();
      
      // Recharger les rapports pour inclure le nouveau
      await loadReports();
      
      // Réinitialiser le formulaire et fermer le dialog
      setReportType('');
      setReportPeriod('');
      setShowGenerateDialog(false);
      
      toast.success(`Rapport "${title}" créé avec succès!`);
    } catch (error: any) {
      console.error('Erreur lors de la génération:', error);
      toast.error(error.message || 'Erreur lors de la génération du rapport');
    } finally {
      setGeneratingReport(false);
    }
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

  if (!reports) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Vérifier les permissions pour voir les rapports financiers
  const userRole = session.user?.role as any;
  const canViewFinancials = canViewFinancialReports(userRole) || session.user?.isSystemAdmin;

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

  const allReports = reports.sort((a, b) => new Date(b.generatedDate).getTime() - new Date(a.generatedDate).getTime());

  const renderReportCard = (report: any) => (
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
            
            <p className="text-gray-600 mb-4">
              {report.description}
            </p>

            {/* Résumé des métriques selon le type */}
            {report.summary && 'totalRevenue' in report.summary && canViewFinancials && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-gray-600">Revenus</div>
                  <div className="font-semibold text-green-600">
                    {formatAmount(report.summary.totalRevenue)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Dépenses</div>
                  <div className="font-semibold text-red-600">
                    {formatAmount(report.summary.totalExpenses)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Bénéfice</div>
                  <div className={`font-semibold ${report.summary.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatAmount(report.summary.netIncome)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Transactions</div>
                  <div className="font-semibold text-blue-600">
                    {report.summary.transactionCount}
                  </div>
                </div>
              </div>
            )}

            {report.summary && 'totalMembers' in report.summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-gray-600">Total Membres</div>
                  <div className="font-semibold text-blue-600">
                    {report.summary.totalMembers}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Actifs</div>
                  <div className="font-semibold text-green-600">
                    {report.summary.activeMembers}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Nouveaux</div>
                  <div className="font-semibold text-purple-600">
                    {report.summary.newMembers}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">En attente</div>
                  <div className="font-semibold text-orange-600">
                    {report.summary.pendingValidations}
                  </div>
                </div>
              </div>
            )}

            {report.summary && 'eventsOrganized' in report.summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-gray-600">Événements</div>
                  <div className="font-semibold text-blue-600">
                    {report.summary.eventsOrganized}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Participants</div>
                  <div className="font-semibold text-green-600">
                    {report.summary.totalParticipants}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Documents</div>
                  <div className="font-semibold text-purple-600">
                    {report.summary.documentsPublished}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Aides</div>
                  <div className="font-semibold text-orange-600">
                    {report.summary.aidsDistributed}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center text-sm text-gray-600 space-x-4">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                Période: {report.period}
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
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
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleDownloadReport(report.id, report.title)}
                disabled={downloadingReports.has(report.id)}
              >
                {downloadingReports.has(report.id) ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-1" />
                )}
                Télécharger PDF
              </Button>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleViewDetails(report.id)}
            >
              <Eye className="h-4 w-4 mr-1" />
              Voir détails
            </Button>
            {session.user?.isSystemAdmin && (
              <>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleShareReport(report.id, report.title)}
                >
                  <Share className="h-4 w-4 mr-1" />
                  Partager
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleEditReport(report)}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Modifier
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline"
                      disabled={deletingReports.has(report.id)}
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      {deletingReports.has(report.id) ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 mr-1" />
                      )}
                      Supprimer
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                      <AlertDialogDescription>
                        Êtes-vous sûr de vouloir supprimer le rapport "{report.title}" ? 
                        Cette action est irréversible.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteReport(report.id, report.title)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Supprimer
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
          <div className="text-xs text-gray-500">
            ID: {report.id}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rapports</h1>
          <p className="text-gray-600 mt-2">
            Consultez les rapports et analyses de l'association
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={() => router.push('/dashboard/reports/members')}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <Users className="h-4 w-4 mr-2" />
            Rapports Membres
          </Button>

          {session.user?.isSystemAdmin && (
            <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <FileText className="h-4 w-4 mr-2" />
                  Générer un rapport
                </Button>
              </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Générer un nouveau rapport</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Type de rapport</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le type de rapport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="financial-monthly">Rapport Financier Mensuel</SelectItem>
                      <SelectItem value="financial-quarterly">Rapport Financier Trimestriel</SelectItem>
                      <SelectItem value="financial-annual">Rapport Financier Annuel</SelectItem>
                      <SelectItem value="membership">Rapport des Membres</SelectItem>
                      <SelectItem value="activities">Rapport d'Activités</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="report-period">Période</Label>
                  <Select value={reportPeriod} onValueChange={setReportPeriod}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez la période" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current-month">Mois actuel</SelectItem>
                      <SelectItem value="last-month">Mois dernier</SelectItem>
                      <SelectItem value="current-quarter">Trimestre actuel</SelectItem>
                      <SelectItem value="last-quarter">Trimestre dernier</SelectItem>
                      <SelectItem value="current-year">Année actuelle</SelectItem>
                      <SelectItem value="last-year">Année dernière</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Information</h4>
                  <p className="text-sm text-blue-800">
                    La génération du rapport peut prendre quelques minutes selon la quantité de données à traiter. 
                    Vous serez notifié une fois le rapport prêt.
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowGenerateDialog(false)}
                  disabled={generatingReport}
                >
                  Annuler
                </Button>
                <Button 
                  onClick={handleGenerateReport}
                  disabled={generatingReport || !reportType || !reportPeriod}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {generatingReport ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Génération...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Générer
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          )}

          {/* Dialog d'édition */}
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Modifier le rapport</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Titre du rapport</Label>
                  <Input
                    id="edit-title"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    placeholder="Titre du rapport"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Type de rapport</Label>
                  <Select value={editForm.type} onValueChange={(value) => setEditForm({ ...editForm, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le type de rapport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MONTHLY">Mensuel</SelectItem>
                      <SelectItem value="QUARTERLY">Trimestriel</SelectItem>
                      <SelectItem value="ANNUAL">Annuel</SelectItem>
                      <SelectItem value="CUSTOM">Personnalisé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-period">Période</Label>
                  <Input
                    id="edit-period"
                    value={editForm.period}
                    onChange={(e) => setEditForm({ ...editForm, period: e.target.value })}
                    placeholder="Période (ex: 2024-11, Q4 2024, 2024)"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-status">Statut</Label>
                  <Select value={editForm.status} onValueChange={(value) => setEditForm({ ...editForm, status: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DRAFT">Brouillon</SelectItem>
                      <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                      <SelectItem value="PUBLISHED">Publié</SelectItem>
                      <SelectItem value="ARCHIVED">Archivé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Information</h4>
                  <p className="text-sm text-blue-800">
                    La modification du rapport mettra à jour ses informations de base. 
                    Le contenu des données n'est pas modifiable depuis cette interface.
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowEditDialog(false);
                    setEditingReport(null);
                  }}
                >
                  Annuler
                </Button>
                <Button 
                  onClick={handleUpdateReport}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Rapports</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalReports || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Publiés</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.publishedReports || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ce mois</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.currentMonthReports || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Download className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Téléchargements</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalDownloads || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets par type */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="financial">Financiers</TabsTrigger>
          <TabsTrigger value="membership">Adhésions</TabsTrigger>
          <TabsTrigger value="activities">Activités</TabsTrigger>
          <TabsTrigger value="member-reports">Rapports Membres</TabsTrigger>
          <TabsTrigger value="analytics">Analyses</TabsTrigger>
        </TabsList>

        {/* Filtres */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex gap-2">
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="current-month">Ce mois</SelectItem>
                    <SelectItem value="current-quarter">Ce trimestre</SelectItem>
                  </SelectContent>
                </Select>
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="MONTHLY">Mensuel</SelectItem>
                    <SelectItem value="QUARTERLY">Trimestriel</SelectItem>
                    <SelectItem value="ANNUAL">Annuel</SelectItem>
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
                    <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value="all" className="space-y-4">
          {allReports.map(renderReportCard)}
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          {canViewFinancials ? (
            allReports.filter(r => r.type === 'MONTHLY' || r.type === 'QUARTERLY' || r.type === 'ANNUAL').map(renderReportCard)
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Accès restreint
                </h3>
                <p className="text-gray-600">
                  Vous n'avez pas les permissions nécessaires pour consulter les rapports financiers.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="membership" className="space-y-4">
          {allReports.filter(r => r.type === 'CUSTOM' && r.data?.generationType === 'membership').map(renderReportCard)}
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          {allReports.filter(r => r.type === 'CUSTOM' && r.data?.generationType === 'activities').map(renderReportCard)}
        </TabsContent>

        <TabsContent value="member-reports" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Rapports Détaillés sur les Membres
              </h3>
              <p className="text-gray-600 mb-6">
                Accédez à des analyses détaillées sur différentes catégories de membres : 
                actifs/inactifs, cotisations, nouveaux adhérents, bénéficiaires de prestations, etc.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-sm">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <UserCheck className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <div className="font-medium">Membres Actifs</div>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                  <UserX className="h-6 w-6 text-red-600 mx-auto mb-2" />
                  <div className="font-medium">Membres Inactifs</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <div className="font-medium">Cotisations à Jour</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <Gift className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                  <div className="font-medium">Avec Prestations</div>
                </div>
              </div>

              <Button 
                onClick={() => router.push('/dashboard/reports/members')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Users className="h-4 w-4 mr-2" />
                Accéder aux Rapports Membres
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Analyses avancées
              </h3>
              <p className="text-gray-600 mb-4">
                Cette fonctionnalité sera disponible prochainement pour des analyses détaillées.
              </p>
              <Button variant="outline">
                Être notifié
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
