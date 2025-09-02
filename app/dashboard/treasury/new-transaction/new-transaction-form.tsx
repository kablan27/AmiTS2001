
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  DollarSign, 
  Save, 
  User,
  FileText,
  Calendar,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  memberNumber: string;
  memberStatus: string;
}

interface NewTransactionFormProps {
  user: User;
}

export function NewTransactionForm({ user }: NewTransactionFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    type: '',
    amount: '',
    description: '',
    userId: '',
    fiscalYear: new Date().getFullYear().toString(),
    quarter: '',
    transactionDate: new Date().toISOString().split('T')[0],
    status: 'COMPLETED',
    generateReceipt: true,
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/members?active=true');
      if (response.ok) {
        const data = await response.json();
        setMembers(data?.members || []);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation côté client
    const specialEntities = ['ASSOCIATION', 'BUREAU_EXECUTIF'];
    const memberSpecificTypes = ['ADHESION_COTISATION', 'QUARTERLY_COTISATION'];
    
    if (specialEntities.includes(formData.userId) && memberSpecificTypes.includes(formData.type)) {
      setError('Les cotisations d\'adhésion et trimestrielles doivent être associées à un membre spécifique.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/treasury/transactions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création de la transaction');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/dashboard/treasury/transaction/${data.transaction.id}`);
      }, 2000);

    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const transactionTypes = [
    { value: 'ADHESION_COTISATION', label: 'Cotisation d\'adhésion', income: true },
    { value: 'QUARTERLY_COTISATION', label: 'Cotisation trimestrielle', income: true },
    { value: 'EXCEPTIONAL_COTISATION', label: 'Cotisation exceptionnelle', income: true },
    { value: 'DONATION', label: 'Don', income: true },
    { value: 'EXPENSE', label: 'Dépense', income: false },
    { value: 'FINANCIAL_AID', label: 'Aide financière', income: false },
  ];

  const quarters = [
    { value: 'Q1', label: 'T1 (Jan-Mar)' },
    { value: 'Q2', label: 'T2 (Avr-Juin)' },
    { value: 'Q3', label: 'T3 (Juil-Sep)' },
    { value: 'Q4', label: 'T4 (Oct-Déc)' },
  ];

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Transaction créée avec succès !
            </h3>
            <p className="text-gray-600 mb-6">
              La transaction a été enregistrée et {formData.generateReceipt ? 'le reçu a été généré automatiquement' : 'sera traitée sous peu'}.
            </p>
            <div className="flex gap-4 justify-center">
              <Button asChild>
                <Link href="/dashboard/treasury">
                  Retour à la trésorerie
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/dashboard/treasury">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <DollarSign className="h-8 w-8 text-blue-600" />
              Nouvelle Transaction
            </h1>
            <p className="text-gray-600 mt-1">
              Enregistrer une cotisation, don ou dépense
            </p>
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Transaction Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Détails de la transaction
              </CardTitle>
              <CardDescription>
                Informations principales de la transaction
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type de transaction *</Label>
                <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez le type" />
                  </SelectTrigger>
                  <SelectContent>
                    {transactionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label} {type.income ? '(+)' : '(-)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Montant (FCFA) *</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  step="1"
                  required
                  placeholder="10000"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Description de la transaction..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transactionDate">Date de transaction *</Label>
                <Input
                  id="transactionDate"
                  name="transactionDate"
                  type="date"
                  required
                  value={formData.transactionDate}
                  onChange={(e) => handleChange('transactionDate', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Member & Financial Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations transaction
              </CardTitle>
              <CardDescription>
                Personne/entité concernée et détails financiers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userId">Concerné</Label>
                <Select value={formData.userId} onValueChange={(value) => handleChange('userId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez qui est concerné" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ASSOCIATION">Toute l'association</SelectItem>
                    <SelectItem value="BUREAU_EXECUTIF">Bureau exécutif</SelectItem>
                    {members.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs text-gray-500 border-b">
                          ────────────────────
                        </div>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.firstName} {member.lastName} ({member.memberNumber})
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fiscalYear">Année fiscale *</Label>
                <Select value={formData.fiscalYear} onValueChange={(value) => handleChange('fiscalYear', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez l'année" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {['QUARTERLY_COTISATION'].includes(formData.type) && (
                <div className="space-y-2">
                  <Label htmlFor="quarter">Trimestre</Label>
                  <Select value={formData.quarter} onValueChange={(value) => handleChange('quarter', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le trimestre" />
                    </SelectTrigger>
                    <SelectContent>
                      {quarters.map((quarter) => (
                        <SelectItem key={quarter.value} value={quarter.value}>
                          {quarter.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="status">Statut *</Label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez le statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COMPLETED">Complétée</SelectItem>
                    <SelectItem value="PENDING">En attente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="generateReceipt"
                  checked={formData.generateReceipt}
                  onChange={(e) => handleChange('generateReceipt', e.target.checked.toString())}
                  className="rounded border-gray-300 focus:ring-blue-500"
                />
                <Label htmlFor="generateReceipt" className="text-sm">
                  Générer automatiquement le reçu
                </Label>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-6">
          <Button variant="outline" type="button" asChild>
            <Link href="/dashboard/treasury">
              Annuler
            </Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Création...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Créer la transaction
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
