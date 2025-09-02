
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  HandHeart,
  Plus,
  Search,
  DollarSign,
  Users,
  Calendar,
  User,
  Edit,
  Eye,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Trash2,
  MoreHorizontal
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface AidProgram {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  targetAmount: number;
  currentAmount: number;
  maxBeneficiaries: number | null;
  startDate: Date;
  endDate: Date;
  organizer: string;
  criteria: string[];
  createdAt: Date;
  creator: {
    firstName: string;
    lastName: string;
  };
  applications: Array<{
    id: string;
    status: string;
    applicant: {
      firstName: string;
      lastName: string;
    };
  }>;
  _count: {
    applications: number;
  };
}

interface AidsStats {
  totalActiveAids: number;
  totalBeneficiaries: number;
  totalCurrentAmount: number;
  totalTargetAmount: number;
  realizationRate: number;
}

interface AidsPageClientProps {
  initialAids: AidProgram[];
  stats: AidsStats;
  userIsSystemAdmin: boolean;
  userName?: string;
}

export function AidsPageClient({ initialAids, stats, userIsSystemAdmin, userName }: AidsPageClientProps) {
  const router = useRouter();
  const [aids, setAids] = useState(initialAids);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-100 text-green-800">Actif</Badge>;
      case 'COMPLETED':
        return <Badge className="bg-blue-100 text-blue-800">Terminé</Badge>;
      case 'SUSPENDED':
        return <Badge className="bg-yellow-100 text-yellow-800">Suspendu</Badge>;
      case 'CANCELLED':
        return <Badge className="bg-red-100 text-red-800">Annulé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const categories: { [key: string]: { label: string; color: string } } = {
      'EDUCATION': { label: 'Éducation', color: 'bg-purple-100 text-purple-800' },
      'EMERGENCY': { label: 'Urgence', color: 'bg-red-100 text-red-800' },
      'ENTREPRENEURSHIP': { label: 'Entrepreneuriat', color: 'bg-orange-100 text-orange-800' },
      'FAMILY': { label: 'Famille', color: 'bg-pink-100 text-pink-800' },
      'MEDICAL': { label: 'Médical', color: 'bg-blue-100 text-blue-800' },
      'HOUSING': { label: 'Logement', color: 'bg-teal-100 text-teal-800' },
      'OTHER': { label: 'Autre', color: 'bg-gray-100 text-gray-800' }
    };
    const cat = categories[category] || { label: category, color: 'bg-gray-100 text-gray-800' };
    return <Badge className={cat.color}>{cat.label}</Badge>;
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString()} FCFA`;
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.round((current / target) * 100);
  };

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR');
  };

  const handleDelete = async (programId: string, title: string) => {
    try {
      setIsDeleting(programId);
      toast.loading('Suppression en cours...', { id: 'delete-program' });

      const response = await fetch(`/api/aids/${programId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }

      toast.success('Programme d\'aide supprimé avec succès', { id: 'delete-program' });
      setAids(aids.filter(aid => aid.id !== programId));
    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      toast.error(error.message, { id: 'delete-program' });
    } finally {
      setIsDeleting(null);
    }
  };

  const filteredAids = aids.filter(aid => {
    const matchesSearch = aid.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         aid.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || aid.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || aid.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getFilteredAidsByStatus = (status: string) => {
    return aids.filter(aid => aid.status === status);
  };

  const canEdit = (program: AidProgram) => {
    return userIsSystemAdmin || `${program.creator.firstName} ${program.creator.lastName}` === userName;
  };

  const approvedBeneficiaries = (program: AidProgram) => {
    return program.applications.filter(app => app.status === 'APPROVED').length;
  };

  const AidCard = ({ aid }: { aid: AidProgram }) => (
    <Card key={aid.id} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-semibold text-gray-900">
                {aid.title}
              </h3>
              <div className="flex gap-2">
                {getStatusBadge(aid.status)}
                {getCategoryBadge(aid.category)}
              </div>
            </div>
            
            <p className="text-gray-600 mb-4 leading-relaxed">
              {aid.description}
            </p>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Progression des fonds</span>
            <span className="text-sm text-gray-600">
              {formatAmount(aid.currentAmount)} / {formatAmount(aid.targetAmount)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min(getProgressPercentage(aid.currentAmount, aid.targetAmount), 100)}%` }}
            ></div>
          </div>
          <div className="text-right mt-1">
            <span className="text-xs text-gray-500">
              {getProgressPercentage(aid.currentAmount, aid.targetAmount)}% atteint
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Users className="h-4 w-4 mr-2 text-blue-500" />
            <div>
              <div className="font-medium">
                {approvedBeneficiaries(aid)} bénéficiaire{approvedBeneficiaries(aid) > 1 ? 's' : ''}
              </div>
              {aid.maxBeneficiaries && (
                <div className="text-xs">
                  / {aid.maxBeneficiaries} max
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="h-4 w-4 mr-2 text-green-500" />
            <div>
              <div className="font-medium">{formatDate(aid.startDate)}</div>
              <div className="text-xs">au {formatDate(aid.endDate)}</div>
            </div>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <User className="h-4 w-4 mr-2 text-purple-500" />
            <div>
              <div className="font-medium">{aid.organizer || 'Non spécifié'}</div>
              <div className="text-xs">Par {aid.creator.firstName} {aid.creator.lastName}</div>
            </div>
          </div>
        </div>

        {/* Critères d'éligibilité */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Critères d'éligibilité:</h4>
          <div className="flex flex-wrap gap-1">
            {aid.criteria.map((criterion, index) => (
              <Badge key={index} variant="outline" className="text-xs bg-gray-50">
                {criterion}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-gray-600">
            Créé le {formatDate(aid.createdAt)}
          </div>
          <div className="flex gap-2">
            {aid.status === 'ACTIVE' && (
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                Faire une demande
              </Button>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => router.push(`/dashboard/aids/${aid.id}`)}
            >
              <Eye className="h-4 w-4 mr-1" />
              Détails
            </Button>
            {canEdit(aid) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push(`/dashboard/aids/${aid.id}/edit`)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onSelect={(e) => e.preventDefault()}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                        <AlertDialogDescription>
                          Êtes-vous sûr de vouloir supprimer le programme d'aide "{aid.title}" ?
                          Cette action est irréversible et supprimera également toutes les demandes associées.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(aid.id, aid.title)}
                          disabled={isDeleting === aid.id}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {isDeleting === aid.id ? 'Suppression...' : 'Supprimer'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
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
          <h1 className="text-3xl font-bold text-gray-900">Aides & Soutiens</h1>
          <p className="text-gray-600 mt-2">
            Programmes de solidarité et d'entraide de l'association AmiTS 2001 - INPHB
          </p>
        </div>
        {userIsSystemAdmin && (
          <Link href="/dashboard/aids/new">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Créer une aide
            </Button>
          </Link>
        )}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <HandHeart className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Aides Actives</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalActiveAids}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Bénéficiaires</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBeneficiaries}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Fonds Collectés</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(stats.totalCurrentAmount / 1000000)}M
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Taux Réalisation</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.realizationRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets par statut */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Toutes ({aids.length})</TabsTrigger>
          <TabsTrigger value="ACTIVE">Actives ({getFilteredAidsByStatus('ACTIVE').length})</TabsTrigger>
          <TabsTrigger value="COMPLETED">Terminées ({getFilteredAidsByStatus('COMPLETED').length})</TabsTrigger>
          <TabsTrigger value="my-requests">Mes demandes</TabsTrigger>
          <TabsTrigger value="apply">Faire une demande</TabsTrigger>
        </TabsList>

        {/* Filtres et recherche */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input 
                  placeholder="Rechercher une aide..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="EDUCATION">Éducation</SelectItem>
                    <SelectItem value="EMERGENCY">Urgence</SelectItem>
                    <SelectItem value="ENTREPRENEURSHIP">Entrepreneuriat</SelectItem>
                    <SelectItem value="FAMILY">Famille</SelectItem>
                    <SelectItem value="MEDICAL">Médical</SelectItem>
                    <SelectItem value="HOUSING">Logement</SelectItem>
                    <SelectItem value="OTHER">Autre</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="ACTIVE">Actif</SelectItem>
                    <SelectItem value="COMPLETED">Terminé</SelectItem>
                    <SelectItem value="SUSPENDED">Suspendu</SelectItem>
                    <SelectItem value="CANCELLED">Annulé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value="all" className="space-y-4">
          {filteredAids.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <HandHeart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun programme d'aide trouvé
                </h3>
                <p className="text-gray-600 mb-4">
                  {aids.length === 0 
                    ? 'Aucun programme d\'aide n\'a encore été créé.' 
                    : 'Aucun programme d\'aide ne correspond à vos critères de recherche.'
                  }
                </p>
                {userIsSystemAdmin && aids.length === 0 && (
                  <Link href="/dashboard/aids/new">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Créer le premier programme
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredAids.map((aid) => <AidCard key={aid.id} aid={aid} />)
          )}
        </TabsContent>

        {/* Onglets par statut */}
        {['ACTIVE', 'COMPLETED'].map((status) => (
          <TabsContent key={status} value={status} className="space-y-4">
            {getFilteredAidsByStatus(status).map((aid) => <AidCard key={aid.id} aid={aid} />)}
          </TabsContent>
        ))}

        <TabsContent value="my-requests" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <HandHeart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Mes demandes d'aide
              </h3>
              <p className="text-gray-600 mb-4">
                Cette section affichera l'historique de vos demandes d'aide et leur statut.
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Faire une nouvelle demande
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apply" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Formulaire de demande d'aide
              </h3>
              <p className="text-gray-600 mb-4">
                Cette section contiendra le formulaire pour faire une demande d'aide auprès de l'association.
              </p>
              <Button className="bg-green-600 hover:bg-green-700">
                Commencer une demande
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
