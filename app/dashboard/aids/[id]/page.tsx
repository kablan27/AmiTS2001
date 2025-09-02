
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  HandHeart, 
  Calendar, 
  User,
  Users,
  DollarSign,
  Edit,
  Trash2,
  FileText,
  CheckCircle,
  Clock,
  Target
} from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { AidProgramActions } from '@/components/aids/AidProgramActions';

interface PageProps {
  params: { id: string }
}

async function getAidProgram(id: string) {
  try {
    const program = await prisma.aidProgram.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        applications: {
          include: {
            applicant: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            reviewedBy: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    return program;
  } catch (error) {
    console.error('Erreur lors de la récupération du programme d\'aide:', error);
    return null;
  }
}

export default async function AidProgramDetailsPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  const program = await getAidProgram(params.id);

  if (!program) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <HandHeart className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Programme d'aide introuvable</h2>
        <p className="text-gray-600 mb-4">Le programme d'aide que vous cherchez n'existe pas ou a été supprimé.</p>
        <Button asChild>
          <Link href="/dashboard/aids">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux aides
          </Link>
        </Button>
      </div>
    );
  }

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
      'MEDICAL': { label: 'Médical', color: 'bg-blue-100 text-blue-800' }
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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR');
  };

  const approvedApplications = program.applications.filter(app => app.status === 'APPROVED');
  const pendingApplications = program.applications.filter(app => app.status === 'PENDING');

  const canEdit = session.user?.isSystemAdmin || program.createdBy === session.user?.id;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/aids">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{program.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              {getStatusBadge(program.status)}
              {getCategoryBadge(program.category)}
            </div>
          </div>
        </div>
        
        <AidProgramActions program={program} userCanEdit={canEdit} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Program Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HandHeart className="h-5 w-5 text-blue-600" />
                Description du programme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed">
                {program.description}
              </p>
            </CardContent>
          </Card>

          {/* Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                Progression financière
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Objectif financier</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {formatAmount(program.targetAmount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Montant collecté</span>
                  <span className="text-lg font-semibold text-green-600">
                    {formatAmount(program.currentAmount)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min(getProgressPercentage(program.currentAmount, program.targetAmount), 100)}%` }}
                  ></div>
                </div>
                <div className="text-center">
                  <span className="text-sm text-gray-500">
                    {getProgressPercentage(program.currentAmount, program.targetAmount)}% de l'objectif atteint
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Eligibility Criteria */}
          {program.criteria && program.criteria.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Critères d'éligibilité
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {program.criteria.map((criterion, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700">{criterion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Applications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-600" />
                Demandes d'aide ({program.applications.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {program.applications.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Aucune demande pour ce programme pour le moment.
                </p>
              ) : (
                <div className="space-y-4">
                  {program.applications.map((application) => (
                    <div key={application.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {application.applicant.firstName} {application.applicant.lastName}
                          </h4>
                          <p className="text-sm text-gray-600">
                            Demandé le {formatDate(application.createdAt)}
                          </p>
                        </div>
                        <Badge className={
                          application.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                          application.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {application.status === 'APPROVED' ? 'Approuvé' :
                           application.status === 'PENDING' ? 'En attente' : 'Rejeté'}
                        </Badge>
                      </div>
                      {application.requestedAmount && (
                        <p className="text-sm text-gray-600 mb-2">
                          Montant demandé: {formatAmount(application.requestedAmount)}
                        </p>
                      )}
                      <p className="text-sm text-gray-700">
                        {application.justification}
                      </p>
                      {application.decision && (
                        <div className="mt-2 pt-2 border-t">
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Décision:</span> {application.decision}
                          </p>
                          {application.reviewedBy && (
                            <p className="text-xs text-gray-500">
                              Par {application.reviewedBy.firstName} {application.reviewedBy.lastName} 
                              le {application.decisionDate ? formatDate(application.decisionDate) : ''}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium">{approvedApplications.length} bénéficiaire{approvedApplications.length > 1 ? 's' : ''}</div>
                  <div className="text-sm text-gray-600">
                    {program.maxBeneficiaries ? `/ ${program.maxBeneficiaries} max` : 'Illimité'}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium">{pendingApplications.length} en attente</div>
                  <div className="text-sm text-gray-600">Demandes à traiter</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium">{program.organizer}</div>
                  <div className="text-sm text-gray-600">Organisme responsable</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Période d'activité</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium">{formatDate(program.startDate)}</div>
                  <div className="text-sm text-gray-600">Date de début</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-red-600" />
                <div>
                  <div className="font-medium">{formatDate(program.endDate)}</div>
                  <div className="text-sm text-gray-600">Date de fin</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations de création</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-orange-600" />
                <div>
                  <div className="font-medium">
                    {program.creator.firstName} {program.creator.lastName}
                  </div>
                  <div className="text-sm text-gray-600">Créé par</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium">{formatDate(program.createdAt)}</div>
                  <div className="text-sm text-gray-600">Date de création</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {program.status === 'ACTIVE' && session.user?.isValidMember && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4 text-center">
                <HandHeart className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-green-800 mb-2">Faire une demande</h3>
                <p className="text-sm text-green-700 mb-3">
                  Vous êtes éligible pour faire une demande d'aide dans ce programme.
                </p>
                <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full">
                  Postuler maintenant
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
