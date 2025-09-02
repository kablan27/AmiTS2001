
'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { canManageFinances } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Save, 
  X,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

interface PageProps {
  params: { id: string }
}

interface TransactionData {
  id: string;
  amount: number;
  description: string;
  type: string;
  paymentMethod: string;
  paymentReference?: string;
  status: string;
  fiscalYear: string;
  quarter?: number;
  transactionDate: string;
  paidDate?: string;
  reference: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    memberNumber: string;
  };
}

const transactionSchema = yup.object().shape({
  amount: yup.number().required('Le montant est obligatoire').positive('Le montant doit être positif'),
  description: yup.string().required('La description est obligatoire').min(3, 'La description doit contenir au moins 3 caractères'),
  type: yup.string().required('Le type est obligatoire'),
  paymentMethod: yup.string().required('La méthode de paiement est obligatoire'),
  paymentReference: yup.string(),
  status: yup.string().required('Le statut est obligatoire'),
  fiscalYear: yup.string().required('L\'année fiscale est obligatoire'),
  quarter: yup.number().nullable(),
  transactionDate: yup.string().required('La date de transaction est obligatoire'),
  paidDate: yup.string().nullable(),
});

export default function EditTransactionPage({ params }: PageProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [transaction, setTransaction] = useState<TransactionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(transactionSchema)
  });

  const selectedType = watch('type');
  const selectedStatus = watch('status');
  const selectedPaymentMethod = watch('paymentMethod');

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
      const transactionData = data.transaction;
      
      setTransaction(transactionData);
      
      // Remplir le formulaire avec les données existantes
      setValue('amount', transactionData.amount);
      setValue('description', transactionData.description);
      setValue('type', transactionData.type);
      setValue('paymentMethod', transactionData.paymentMethod || 'CASH');
      setValue('paymentReference', transactionData.paymentReference || '');
      setValue('status', transactionData.status);
      setValue('fiscalYear', transactionData.fiscalYear);
      setValue('quarter', transactionData.quarter || null);
      setValue('transactionDate', transactionData.transactionDate.split('T')[0]);
      setValue('paidDate', transactionData.paidDate ? transactionData.paidDate.split('T')[0] : '');
      
    } catch (error) {
      console.error('Error fetching transaction:', error);
      toast.error('Erreur lors du chargement de la transaction');
      router.push('/dashboard/treasury');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      setSaving(true);
      
      const updateData = {
        ...data,
        quarter: data.quarter || null,
        paidDate: data.paidDate || null,
        paymentReference: data.paymentReference || null,
      };

      const response = await fetch(`/api/treasury/transactions/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour');
      }

      toast.success('Transaction mise à jour avec succès');
      router.push(`/dashboard/treasury/transaction/${params.id}`);
      
    } catch (error: any) {
      console.error('Error updating transaction:', error);
      toast.error(error.message || 'Erreur lors de la mise à jour de la transaction');
    } finally {
      setSaving(false);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/treasury/transaction/${params.id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Modifier la transaction
            </h1>
            <p className="text-gray-600">
              Référence: {transaction.reference}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations de base</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Montant (FCFA) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      {...register('amount')}
                      className={errors.amount ? 'border-red-500' : ''}
                    />
                    {errors.amount && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.amount.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="type">Type de transaction *</Label>
                    <Select value={selectedType} onValueChange={(value) => setValue('type', value)}>
                      <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Sélectionnez le type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADHESION_COTISATION">Cotisation adhésion</SelectItem>
                        <SelectItem value="QUARTERLY_COTISATION">Cotisation trimestrielle</SelectItem>
                        <SelectItem value="EXCEPTIONAL_COTISATION">Cotisation exceptionnelle</SelectItem>
                        <SelectItem value="DONATION">Don</SelectItem>
                        <SelectItem value="EXPENSE">Dépense</SelectItem>
                        <SelectItem value="FINANCIAL_AID">Aide financière</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.type && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.type.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    {...register('description')}
                    placeholder="Description de la transaction"
                    className={errors.description ? 'border-red-500' : ''}
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">Statut *</Label>
                    <Select value={selectedStatus} onValueChange={(value) => setValue('status', value)}>
                      <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Sélectionnez le statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">En attente</SelectItem>
                        <SelectItem value="COMPLETED">Complétée</SelectItem>
                        <SelectItem value="CANCELLED">Annulée</SelectItem>
                        <SelectItem value="REFUNDED">Remboursée</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.status && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.status.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="fiscalYear">Année fiscale *</Label>
                    <Input
                      id="fiscalYear"
                      {...register('fiscalYear')}
                      placeholder="2024"
                      className={errors.fiscalYear ? 'border-red-500' : ''}
                    />
                    {errors.fiscalYear && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.fiscalYear.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="quarter">Trimestre</Label>
                  <Select value={watch('quarter')?.toString() || 'none'} onValueChange={(value) => setValue('quarter', value === 'none' ? null : parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le trimestre (optionnel)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucun</SelectItem>
                      <SelectItem value="1">T1 - Janvier à Mars</SelectItem>
                      <SelectItem value="2">T2 - Avril à Juin</SelectItem>
                      <SelectItem value="3">T3 - Juillet à Septembre</SelectItem>
                      <SelectItem value="4">T4 - Octobre à Décembre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informations de paiement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="paymentMethod">Méthode de paiement *</Label>
                    <Select value={selectedPaymentMethod} onValueChange={(value) => setValue('paymentMethod', value)}>
                      <SelectTrigger className={errors.paymentMethod ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Sélectionnez la méthode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CASH">Espèces</SelectItem>
                        <SelectItem value="BANK_TRANSFER">Virement bancaire</SelectItem>
                        <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                        <SelectItem value="CHEQUE">Chèque</SelectItem>
                        <SelectItem value="CARD">Carte bancaire</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.paymentMethod && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.paymentMethod.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="paymentReference">Référence de paiement</Label>
                    <Input
                      id="paymentReference"
                      {...register('paymentReference')}
                      placeholder="Référence du paiement (optionnel)"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="transactionDate">Date de transaction *</Label>
                    <Input
                      id="transactionDate"
                      type="date"
                      {...register('transactionDate')}
                      className={errors.transactionDate ? 'border-red-500' : ''}
                    />
                    {errors.transactionDate && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.transactionDate.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="paidDate">Date de paiement</Label>
                    <Input
                      id="paidDate"
                      type="date"
                      {...register('paidDate')}
                      placeholder="Date de paiement effectif (optionnel)"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-4">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={`/dashboard/treasury/transaction/${params.id}`}>
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </Link>
              </Button>
            </div>
          </div>

          {/* Sidebar - Member Info */}
          <div className="space-y-6">
            {transaction.user && (
              <Card>
                <CardHeader>
                  <CardTitle>Membre concerné</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm space-y-2">
                    <div className="font-medium">
                      {transaction.user.firstName} {transaction.user.lastName}
                    </div>
                    <div className="text-gray-600">
                      N° membre: {transaction.user.memberNumber}
                    </div>
                    <Button variant="outline" size="sm" asChild className="w-full mt-3">
                      <Link href={`/dashboard/members/${transaction.user.id}`}>
                        Voir le profil
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
