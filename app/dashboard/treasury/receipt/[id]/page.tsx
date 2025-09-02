

'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { canViewFinancialReports } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Receipt, 
  Download, 
  Calendar, 
  User,
  DollarSign,
  FileText,
  Printer,
  Share,
  Building,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'react-hot-toast';

interface PageProps {
  params: { id: string }
}

interface ReceiptData {
  id: string;
  receiptNumber: string;
  issueDate: string;
  transactionId: string;
  transaction: {
    id: string;
    amount: number;
    description: string;
    type: string;
    paymentMethod: string;
    paymentReference?: string;
    fiscalYear: string;
    quarter?: number;
    user?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      memberNumber: string;
      address: string;
      city: string;
    };
  };
}

export default function ReceiptPage({ params }: PageProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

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

    fetchReceiptDetails();
  }, [session, status, params.id]);

  const fetchReceiptDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/treasury/receipts/${params.id}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération du reçu');
      }

      const data = await response.json();
      setReceipt(data.receipt);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      toast.error('Erreur lors du chargement du reçu');
      setReceipt(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!receipt) return;
    
    try {
      setIsGeneratingPDF(true);
      toast.loading('Génération du PDF en cours...');

      const receiptElement = document.getElementById('receipt-content');
      if (!receiptElement) {
        throw new Error('Élément du reçu non trouvé');
      }

      // Capture de l'élément en image
      const canvas = await html2canvas(receiptElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`Recu_${receipt.receiptNumber}.pdf`);
      
      toast.dismiss();
      toast.success('PDF téléchargé avec succès');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.dismiss();
      toast.error('Erreur lors de la génération du PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    if (!receipt) return;
    
    const printContent = document.getElementById('receipt-content');
    if (!printContent) {
      toast.error('Impossible d\'imprimer le reçu');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Impossible d\'ouvrir la fenêtre d\'impression');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Reçu ${receipt.receiptNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .receipt-content { max-width: 800px; margin: 0 auto; }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="receipt-content">
            ${printContent.innerHTML}
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    toast.success('Impression lancée');
  };

  const handleShare = async () => {
    if (!receipt) return;
    
    try {
      const shareUrl = `${window.location.origin}/dashboard/treasury/receipt/${receipt.id}`;
      
      if (navigator.share) {
        await navigator.share({
          title: `Reçu ${receipt.receiptNumber}`,
          text: `Reçu de cotisation AmiTS 2001 - INPHB - ${receipt.receiptNumber}`,
          url: shareUrl,
        });
        toast.success('Reçu partagé avec succès');
      } else {
        // Fallback: copier dans le presse-papiers
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Lien du reçu copié dans le presse-papiers');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Erreur lors du partage');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Chargement...</span>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Receipt className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Reçu introuvable</h2>
        <p className="text-gray-600 mb-4">Le reçu que vous cherchez n'existe pas ou a été supprimé.</p>
        <Button asChild>
          <Link href="/dashboard/treasury">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la trésorerie
          </Link>
        </Button>
      </div>
    );
  }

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

  const getPaymentMethodLabel = (method: string) => {
    const methods: { [key: string]: string } = {
      'CASH': 'Espèces',
      'BANK_TRANSFER': 'Virement bancaire',
      'MOBILE_MONEY': 'Mobile Money',
      'CHEQUE': 'Chèque',
      'CARD': 'Carte bancaire'
    };
    return methods[method] || method;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/treasury">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Reçu {receipt.receiptNumber}
            </h1>
            <Badge className="mt-1 bg-green-100 text-green-800">
              Émis
            </Badge>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
          >
            <Download className="h-4 w-4 mr-2" />
            {isGeneratingPDF ? 'Génération...' : 'Télécharger PDF'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handlePrint}
          >
            <Printer className="h-4 w-4 mr-2" />
            Imprimer
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleShare}
          >
            <Share className="h-4 w-4 mr-2" />
            Partager
          </Button>
          <Button size="sm" asChild>
            <Link href={`/dashboard/treasury/transaction/${receipt.transactionId}`}>
              <FileText className="h-4 w-4 mr-2" />
              Voir la transaction
            </Link>
          </Button>
        </div>
      </div>

      {/* Receipt Preview */}
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-8" id="receipt-content">
          {/* Receipt Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Building className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                AmiTS 2001 - INPHB
              </h2>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Association des Anciens INPHB</div>
                <div>Cocody, Abidjan</div>
                <div>contact@amits2001.org</div>
              </div>
            </div>
            
            <div className="text-right">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">REÇU</h1>
              <div className="text-lg font-semibold text-blue-600 mb-4">
                N° {receipt.receiptNumber}
              </div>
              <div className="text-sm text-gray-600">
                <div>Émis le {new Date(receipt.issueDate).toLocaleDateString('fr-FR')}</div>
                <div>Année fiscale: {receipt.transaction?.fiscalYear}</div>
                {receipt.transaction?.quarter && <div>Trimestre: {receipt.transaction.quarter}</div>}
              </div>
            </div>
          </div>

          <Separator className="my-8" />

          {/* Member Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations du membre</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="font-medium">
                    {receipt.transaction?.user?.firstName} {receipt.transaction?.user?.lastName}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    N° de membre: {receipt.transaction?.user?.memberNumber}
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <div>{receipt.transaction?.user?.email}</div>
                  <div>{receipt.transaction?.user?.phone}</div>
                  <div>{receipt.transaction?.user?.address}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Details */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Détails de la transaction</h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Description</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Type</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="px-4 py-3 text-sm">{receipt.transaction?.description}</td>
                    <td className="px-4 py-3 text-sm">
                      <Badge variant="outline">
                        {getTransactionTypeLabel(receipt.transaction?.type)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-semibold">
                      {receipt.transaction?.amount.toLocaleString('fr-FR')} FCFA
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-gray-50 border-t">
                  <tr>
                    <td colSpan={2} className="px-4 py-3 text-sm font-medium">Total</td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-lg">
                      {receipt.transaction?.amount.toLocaleString('fr-FR')} FCFA
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Payment Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations de paiement</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Méthode de paiement</div>
                <div className="font-medium">{getPaymentMethodLabel(receipt.transaction?.paymentMethod || 'CASH')}</div>
              </div>
              {receipt.transaction?.paymentReference && (
                <div>
                  <div className="text-gray-600">Référence de paiement</div>
                  <div className="font-medium font-mono">{receipt.transaction.paymentReference}</div>
                </div>
              )}
            </div>
          </div>

          <Separator className="my-8" />

          {/* Footer */}
          <div className="flex justify-between items-end">
            <div className="text-sm text-gray-600">
              <p>Ce reçu certifie le paiement de la cotisation mentionnée ci-dessus.</p>
              <p className="mt-2">Pour toute question, contactez la trésorerie à contact@amits2001.org</p>
            </div>
            
            <div className="text-right">
              <div className="mb-4">
                <div className="text-sm text-gray-600">Le Trésorier</div>
                <div className="font-medium">Trésorier AmiTS 2001 - INPHB</div>
                <div className="text-sm text-gray-500">Bureau Exécutif</div>
              </div>
              
              <div className="w-32 h-16 border-2 border-dashed border-gray-300 rounded flex items-center justify-center text-xs text-gray-400">
                Signature
              </div>
            </div>
          </div>

          {/* Receipt Footer */}
          <div className="mt-8 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center text-xs text-gray-500">
              <div>
                Reçu généré électroniquement le {new Date(receipt.issueDate).toLocaleDateString('fr-FR')}
              </div>
              <div>
                AmiTS 2001 - INPHB - Association des Anciens INPHB
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
