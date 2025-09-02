
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'react-hot-toast';
import { 
  Users,
  UserCheck,
  UserX,
  CheckCircle,
  XCircle,
  TrendingUp,
  Gift,
  Download,
  Calendar,
  Phone,
  Mail,
  Building,
  Loader2,
  FileText,
  Filter
} from 'lucide-react';

interface MemberReportData {
  title: string;
  type: string;
  generated: string;
  generatedBy: string;
  period: string;
  summary: any;
  members: any[];
}

export default function MemberReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reportType, setReportType] = useState('active-members');
  const [period, setPeriod] = useState('12');
  const [reportData, setReportData] = useState<MemberReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      router.push('/auth/signin');
      return;
    }

    // Générer le rapport initial
    generateReport();
  }, [session, status, router]);

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/reports/members?type=${reportType}&period=${period}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la génération du rapport');
      }

      const data = await response.json();
      setReportData(data);
      toast.success('Rapport généré avec succès');
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la génération du rapport');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReportTypeChange = (value: string) => {
    setReportType(value);
  };

  const handlePeriodChange = (value: string) => {
    setPeriod(value);
  };

  const downloadPDF = () => {
    if (!reportData) return;

    const htmlContent = generatePDFContent();
    
    // Créer un blob avec le contenu HTML
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    
    // Créer une URL temporaire pour le blob
    const url = window.URL.createObjectURL(blob);
    
    // Créer un lien temporaire et déclencher le téléchargement
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Nettoyer l'URL temporaire
    window.URL.revokeObjectURL(url);
    
    // Ouvrir dans une nouvelle fenêtre pour impression/sauvegarde en PDF
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
    
    toast.success('Rapport préparé pour le téléchargement');
  };

  const generatePDFContent = () => {
    if (!reportData) return '';

    const members = reportData.members.map(member => `
      <tr>
        <td>${member.memberNumber || 'N/A'}</td>
        <td>${member.firstName} ${member.lastName}</td>
        <td>${member.email}</td>
        <td>${member.phone || 'N/A'}</td>
        <td>${member.profession || 'N/A'}</td>
        <td>${member.company || 'N/A'}</td>
        <td>${formatDate(member.joinDate)}</td>
        <td>${member.memberStatus || 'N/A'}</td>
        ${reportData.type === 'members-with-aids' ? `
          <td>${member.receivedAids?.length || 0}</td>
          <td>${formatAmount(member.receivedAids?.reduce((sum: number, aid: any) => sum + aid.amount, 0) || 0)}</td>
        ` : ''}
        ${reportData.type.includes('cotisations') ? `
          <td>${member.lastQuarterlyCotisationPaid ? formatDate(member.lastQuarterlyCotisationPaid) : 'Jamais'}</td>
          <td>${member.cotisationDelay || 0} jours</td>
        ` : ''}
      </tr>
    `).join('');

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${reportData.title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #0066cc; padding-bottom: 20px; margin-bottom: 30px; }
        .title { font-size: 24px; font-weight: bold; color: #0066cc; margin-bottom: 10px; }
        .subtitle { font-size: 14px; color: #666; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 18px; font-weight: bold; color: #0066cc; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 15px; }
        .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px; }
        .info-card { background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 5px; padding: 15px; }
        .info-label { font-size: 12px; color: #666; text-transform: uppercase; margin-bottom: 5px; }
        .info-value { font-size: 16px; font-weight: bold; color: #333; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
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
            <div class="info-value">${reportData.title}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Généré par</div>
            <div class="info-value">${reportData.generatedBy}</div>
          </div>
          <div class="info-card">
            <div class="info-label">Date de génération</div>
            <div class="info-value">${formatDate(reportData.generated)}</div>
          </div>
        </div>
      </div>

      ${generateSummarySection()}

      <div class="section">
        <div class="section-title">Liste des Membres</div>
        <table>
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Profession</th>
              <th>Entreprise</th>
              <th>Date d'adhésion</th>
              <th>Statut</th>
              ${reportData.type === 'members-with-aids' ? '<th>Nb Aides</th><th>Montant Total</th>' : ''}
              ${reportData.type.includes('cotisations') ? '<th>Dernière Cotisation</th><th>Retard</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${members}
          </tbody>
        </table>
      </div>

      <div class="footer">
        <p>Document généré automatiquement par le système AmiTS 2001 - INPHB</p>
        <p>Date d'impression: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
      </div>
    </body>
    </html>
    `;
  };

  const generateSummarySection = () => {
    if (!reportData?.summary) return '';

    const summaryCards = Object.entries(reportData.summary).map(([key, value]) => {
      const label = getSummaryLabel(key);
      const formattedValue = typeof value === 'number' ? 
        (key.includes('Amount') || key.includes('avgAidPerMember') ? formatAmount(value) : 
         key.includes('Delay') || key.includes('avgActiveDuration') ? `${Math.round(value)} jours` :
         value.toLocaleString()) : 
        value;

      return `
        <div class="info-card">
          <div class="info-label">${label}</div>
          <div class="info-value">${formattedValue}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="section">
        <div class="section-title">Résumé</div>
        <div class="info-grid">
          ${summaryCards}
        </div>
      </div>
    `;
  };

  const getSummaryLabel = (key: string) => {
    const labels: Record<string, string> = {
      totalCount: 'Total',
      totalMembersCount: 'Total Membres',
      totalAidsCount: 'Total Aides',
      totalAidsAmount: 'Montant Total Aides',
      avgAidPerMember: 'Moyenne par Membre',
      validatedCount: 'Validés',
      activeCount: 'Actifs',
      activeMembers: 'Membres Actifs',
      longTermMembers: 'Membres Anciens (>2 ans)',
      avgDelay: 'Retard Moyen',
      avgActiveDuration: 'Durée Moyenne Active',
      recentlyInactive: 'Récemment Inactifs',
      eligibleForSupport: 'Éligibles Support'
    };
    return labels[key] || key;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString()} FCFA`;
  };

  const getMemberStatusBadge = (status: string | null) => {
    if (!status) return <Badge variant="outline">Non défini</Badge>;
    
    const statusMap: Record<string, { label: string; color: string }> = {
      'ADHERENT': { label: 'Adhérent', color: 'bg-blue-100 text-blue-800' },
      'ACTIVE': { label: 'Actif', color: 'bg-green-100 text-green-800' },
      'HONORARY': { label: 'Honoraire', color: 'bg-purple-100 text-purple-800' },
      'FOUNDER': { label: 'Fondateur', color: 'bg-gold-100 text-gold-800' },
      'SAGE_COMMITTEE': { label: 'Comité des Sages', color: 'bg-gray-100 text-gray-800' }
    };

    const statusInfo = statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
    return <Badge className={statusInfo.color}>{statusInfo.label}</Badge>;
  };

  if (status === 'loading') {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    return null;
  }

  const reportTypes = [
    { value: 'active-members', label: 'Membres Actifs', icon: UserCheck },
    { value: 'inactive-members', label: 'Membres Inactifs', icon: UserX },
    { value: 'up-to-date-cotisations', label: 'Cotisations à Jour', icon: CheckCircle },
    { value: 'overdue-cotisations', label: 'Cotisations en Retard', icon: XCircle },
    { value: 'new-members', label: 'Nouveaux Adhérents', icon: TrendingUp },
    { value: 'members-with-aids', label: 'Membres avec Prestations', icon: Gift },
    { value: 'members-without-aids', label: 'Membres sans Prestations', icon: Users }
  ];

  const periodOptions = [
    { value: '3', label: '3 derniers mois' },
    { value: '6', label: '6 derniers mois' },
    { value: '12', label: '12 derniers mois' },
    { value: '24', label: '24 derniers mois' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rapports sur les Membres</h1>
          <p className="text-gray-600 mt-2">
            Analyses détaillées sur les différentes catégories de membres
          </p>
        </div>
      </div>

      {/* Contrôles de génération */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2 text-blue-600" />
            Paramètres du Rapport
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Type de Rapport
              </label>
              <Select value={reportType} onValueChange={handleReportTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center">
                        <type.icon className="h-4 w-4 mr-2" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(reportType === 'new-members' || reportType === 'members-with-aids') && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Période
                </label>
                <Select value={period} onValueChange={handlePeriodChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une période" />
                  </SelectTrigger>
                  <SelectContent>
                    {periodOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-end">
              <Button 
                onClick={generateReport} 
                disabled={isGenerating}
                className="w-full"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                Générer Rapport
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Résultats du rapport */}
      {reportData && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{reportData.title}</CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Généré le {formatDate(reportData.generated)} par {reportData.generatedBy}
                </p>
              </div>
              <Button onClick={downloadPDF} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Télécharger PDF
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Résumé */}
            {reportData.summary && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Résumé</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(reportData.summary).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600">
                        {getSummaryLabel(key)}
                      </div>
                      <div className="text-lg font-semibold">
                        {typeof value === 'number' ? 
                          (key.includes('Amount') || key.includes('avgAidPerMember') ? formatAmount(value) : 
                           key.includes('Delay') || key.includes('avgActiveDuration') ? `${Math.round(value)} jours` :
                           value.toLocaleString()) : 
                          String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator className="my-6" />

            {/* Liste des membres */}
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Liste des Membres ({reportData.members.length})
              </h3>
              
              <div className="space-y-4">
                {reportData.members.map((member) => (
                  <Card key={member.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold text-lg">
                              {member.firstName} {member.lastName}
                            </h4>
                            {getMemberStatusBadge(member.memberStatus)}
                            {member.isValidMember && (
                              <Badge className="bg-green-100 text-green-800">Validé</Badge>
                            )}
                            {member.isActiveMember && (
                              <Badge className="bg-blue-100 text-blue-800">Actif</Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Badge variant="outline" className="mr-2">#{member.memberNumber || 'N/A'}</Badge>
                            </div>
                            <div className="flex items-center">
                              <Mail className="h-4 w-4 mr-1" />
                              {member.email}
                            </div>
                            {member.phone && (
                              <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-1" />
                                {member.phone}
                              </div>
                            )}
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              Rejoint: {formatDate(member.joinDate)}
                            </div>
                          </div>

                          {(member.profession || member.company) && (
                            <div className="flex items-center mt-2 text-sm text-gray-600">
                              <Building className="h-4 w-4 mr-1" />
                              {member.profession} {member.profession && member.company ? ' chez ' : ''} {member.company}
                            </div>
                          )}

                          {/* Informations spécifiques selon le type de rapport */}
                          {reportData.type === 'members-with-aids' && member.receivedAids && (
                            <div className="mt-3 p-3 bg-green-50 rounded-lg">
                              <h5 className="font-medium text-green-800 mb-2">
                                Prestations Reçues ({member.receivedAids.length})
                              </h5>
                              <div className="space-y-1 text-sm">
                                {member.receivedAids.slice(0, 3).map((aid: any) => (
                                  <div key={aid.id} className="flex justify-between">
                                    <span>{aid.type}: {aid.description || 'N/A'}</span>
                                    <span className="font-medium">{formatAmount(aid.amount)}</span>
                                  </div>
                                ))}
                                {member.receivedAids.length > 3 && (
                                  <div className="text-green-600 font-medium">
                                    ... et {member.receivedAids.length - 3} autre(s)
                                  </div>
                                )}
                                <div className="border-t pt-1 font-semibold">
                                  Total: {formatAmount(member.receivedAids.reduce((sum: number, aid: any) => sum + aid.amount, 0))}
                                </div>
                              </div>
                            </div>
                          )}

                          {reportData.type.includes('cotisations') && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-blue-800">Dernière cotisation:</span>
                                <span className="font-medium">
                                  {member.lastQuarterlyCotisationPaid ? 
                                    formatDate(member.lastQuarterlyCotisationPaid) : 'Jamais'}
                                </span>
                              </div>
                              {member.cotisationDelay > 0 && (
                                <div className="flex justify-between items-center mt-1">
                                  <span className="text-sm text-red-600">Retard:</span>
                                  <span className="font-medium text-red-600">
                                    {member.cotisationDelay} jours
                                  </span>
                                </div>
                              )}
                              {member.isEligibleForSupport && (
                                <Badge className="bg-orange-100 text-orange-800 mt-2">
                                  Éligible au support
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
