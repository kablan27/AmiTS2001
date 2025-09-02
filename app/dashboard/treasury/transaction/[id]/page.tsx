

'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { canManageFinances } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  User,
  FileText,
  Edit,
  Trash2,
  Receipt,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Download
} from 'lucide-react';
import Link from 'next/link';
import { AttachmentUpload } from '@/components/treasury/AttachmentUpload';
import { toast } from 'react-hot-toast';

interface PageProps {
  params: { id: string }
}

interface TransactionData {
  id: string;
  amount: number;
  description: string;
  type: string;
  paymentMethod?: string;
  paymentReference?: string;
  status: string;
  fiscalYear: string;
  quarter?: number;
  transactionDate: string;
  paidDate?: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    memberNumber: string;
    memberStatus: string;
  };
  receipt?: {
    id: string;
    receiptNumber: string;
    pdfUrl?: string;
    issueDate: string;
  };
  attachments?: Array<{
    id: string;
    fileName: string;
    originalName?: string;
    fileSize: number;
    fileType: string;
    filePath: string;
    createdAt: string;
    uploadedBy?: {
      firstName: string;
      lastName: string;
    };
  }>;
}

export default function TransactionDetailsPage({ params }: PageProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [transaction, setTransaction] = useState<TransactionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session?.user) {
      router.push('/auth/signin');
      return;
    }

    const userRole = session.user.role as any;
    const canManage = canManageFinances(userRole) || session.user.isSystemAdmin;

    if (!canManage) {
      router.push('/dashboard?error=access_denied');
      return;
    }

    fetchTransactionDetails();
  }, [session, status, params.id]);

  const fetchTransactionDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/treasury/transactions/${params.id}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de la transaction');
      }

      const data = await response.json();
      setTransaction(data.transaction);
    } catch (error) {
      console.error('Error fetching transaction:', error);
      toast.error('Erreur lors du chargement de la transaction');
      setTransaction(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTransaction = async () => {
    if (!transaction) return;
    
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la transaction ${transaction.reference} ? Cette action est irréversible.`)) {
      return;
    }

    try {
      setDeleting(true);
      
      const response = await fetch(`/api/treasury/transactions/${transaction.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }

      toast.success('Transaction supprimée avec succès');
      router.push('/dashboard/treasury');
      
    } catch (error: any) {
      console.error('Error deleting transaction:', error);
      toast.error(error.message || 'Erreur lors de la suppression de la transaction');
    } finally {
      setDeleting(false);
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

  if (!transaction) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <DollarSign className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Transaction introuvable</h2>
        <p className="text-gray-600 mb-4">La transaction que vous cherchez n'existe pas ou a été supprimée.</p>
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

  const getTransactionStatusBadge = (status: string) => {
    const statusConfig = {
      'PENDING': { label: 'En attente', variant: 'secondary' as const, icon: Clock, color: 'bg-yellow-100 text-yellow-800' },
      'COMPLETED': { label: 'Complétée', variant: 'default' as const, icon: CheckCircle, color: 'bg-green-100 text-green-800' },
      'CANCELLED': { label: 'Annulée', variant: 'destructive' as const, icon: AlertCircle, color: 'bg-red-100 text-red-800' },
      'REFUNDED': { label: 'Remboursée', variant: 'outline' as const, icon: RefreshCw, color: 'bg-blue-100 text-blue-800' },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['PENDING'];
    return (
      <Badge className={`flex items-center gap-1 ${config.color}`}>
        <config.icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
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

  const isIncome = !['EXPENSE', 'FINANCIAL_AID'].includes(transaction.type);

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
              Transaction {transaction.reference}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              {getTransactionStatusBadge(transaction.status)}
              <Badge variant="outline">
                {getTransactionTypeLabel(transaction.type)}
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          {transaction.receipt && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/treasury/receipt/${transaction.receipt.id}`}>
                <Receipt className="h-4 w-4 mr-2" />
                Voir le reçu
              </Link>
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/treasury/transaction/${transaction.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Link>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="text-red-600 hover:text-red-700"
            onClick={handleDeleteTransaction}
            disabled={deleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {deleting ? 'Suppression...' : 'Supprimer'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Transaction Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Détails de la transaction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-600">Type</label>
                  <div className="mt-1 text-sm font-medium">
                    {getTransactionTypeLabel(transaction.type)}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Montant</label>
                  <div className={`mt-1 text-lg font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                    {isIncome ? '+' : '-'}{transaction.amount.toLocaleString('fr-FR')} FCFA
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Statut</label>
                  <div className="mt-1">
                    {getTransactionStatusBadge(transaction.status)}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Référence</label>
                  <div className="mt-1 text-sm font-mono">{transaction.reference}</div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Année fiscale</label>
                  <div className="mt-1 text-sm">{transaction.fiscalYear}</div>
                </div>
                
                {transaction.quarter && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Trimestre</label>
                    <div className="mt-1 text-sm">{transaction.quarter}</div>
                  </div>
                )}
              </div>
              
              {transaction.description && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Description</label>
                  <div className="mt-1 text-sm text-gray-900">{transaction.description}</div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations de paiement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-600">Méthode de paiement</label>
                  <div className="mt-1 text-sm">
                    {getPaymentMethodLabel(transaction.paymentMethod || 'CASH')}
                  </div>
                </div>
                
                {transaction.paymentReference && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Référence de paiement</label>
                    <div className="mt-1 text-sm font-mono">{transaction.paymentReference}</div>
                  </div>
                )}
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Date de transaction</label>
                  <div className="mt-1 text-sm">
                    {new Date(transaction.transactionDate).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                
                {transaction.paidDate && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date de paiement</label>
                    <div className="mt-1 text-sm">
                      {new Date(transaction.paidDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>



          {/* Use the AttachmentUpload component */}
          <AttachmentUpload
            transactionId={transaction.id}
            attachments={(transaction.attachments || [])
              .filter(attachment => attachment.uploadedBy) // Filter out attachments without uploadedBy
              .map(attachment => ({
                id: attachment.id,
                fileName: attachment.fileName,
                originalName: attachment.originalName || undefined,
                fileSize: attachment.fileSize,
                fileType: attachment.fileType,
                filePath: attachment.filePath,
                uploadedBy: attachment.uploadedBy!,
                createdAt: attachment.createdAt,
              }))}
            canEdit={session?.user && (canManageFinances(session.user.role as any) || session.user.isSystemAdmin)}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du membre</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium">
                    {transaction.user?.firstName} {transaction.user?.lastName}
                  </div>
                  <div className="text-sm text-gray-600">{transaction.user?.email}</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Téléphone :</span>
                  <span>{transaction.user?.phone || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Statut :</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    {transaction.user?.memberStatus === 'ACTIVE' ? 'Actif' : transaction.user?.memberStatus || 'Inconnu'}
                  </Badge>
                </div>
              </div>
              
              <Separator />
              
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href={`/dashboard/members/${transaction.user?.id}`}>
                  Voir le profil
                </Link>
              </Button>
            </CardContent>
          </Card>

          {transaction.receipt && (
            <Card>
              <CardHeader>
                <CardTitle>Reçu</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Receipt className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-medium">{transaction.receipt.receiptNumber}</div>
                    <div className="text-sm text-gray-600">
                      Émis le {new Date(transaction.receipt.issueDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" asChild className="flex-1">
                    <Link href={`/dashboard/treasury/receipt/${transaction.receipt.id}`}>
                      <Receipt className="h-4 w-4 mr-2" />
                      Voir
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Historique</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                <div>
                  <div>Transaction créée</div>
                  <div className="text-xs text-gray-500">
                    {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <div>
                  <div>Dernière modification</div>
                  <div className="text-xs text-gray-500">
                    {new Date(transaction.updatedAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
