
import React from 'react'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card'
import { Button } from '../../../../components/ui/button'
import { Badge } from '../../../../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs'
import { Avatar, AvatarFallback } from '../../../../components/ui/avatar'
import { ArrowLeft, User, Mail, Phone, MapPin, Building, Calendar, RefreshCw, Users, Settings, DollarSign, History, FileText } from 'lucide-react'
import ActiveMemberStatusCard from '../../../../components/ActiveMemberStatusCard'
import Link from 'next/link'

interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  memberNumber: string | null
  memberStatus: string | null
  role: string
  address: string | null
  city: string | null
  country: string | null
  profession: string | null
  company: string | null
  joinDate: Date
  lastLogin: Date | null
  graduationYear: string | null
  isValidMember: boolean
  isActiveMember: boolean
  activeMemberManualOverride: boolean
  activeMemberNotes: string | null
  createdAt: Date
  updatedAt: Date
}

async function getMemberById(id: string): Promise<Member | null> {
  const prisma = new PrismaClient()
  try {
    const member = await prisma.user.findFirst({
      where: {
        id: id,
        isSystemAdmin: false // Exclure les admins système
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        memberStatus: true,
        memberNumber: true,
        graduationYear: true,
        isValidMember: true,
        isActiveMember: true,
        activeMemberManualOverride: true,
        activeMemberNotes: true,
        address: true,
        city: true,
        country: true,
        profession: true,
        company: true,
        joinDate: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true
      }
    })

    return member as Member
  } catch (error) {
    console.error('Erreur lors de la récupération du membre:', error)
    return null
  } finally {
    await prisma.$disconnect()
  }
}

interface Props {
  params: { id: string }
}

export default async function MemberDetailPage({ params }: Props) {
  const session = await getServerSession(authOptions)
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin')
  }

  const member = await getMemberById(params.id)

  // Vérifier si l'utilisateur peut éditer (admin ou le membre lui-même)
  const canEdit = session.user?.role && ['SYSTEM_ADMIN', 'ADMIN', 'PRESIDENT'].includes(session.user.role as string)

  if (!member) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Erreur</h1>
          <p className="text-gray-600 mb-4">Membre non trouvé</p>
          <Button asChild variant="outline">
            <Link href="/dashboard/members">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la liste
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button asChild variant="outline" className="mb-4">
          <Link href="/dashboard/members">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Link>
        </Button>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Détails du membre</h1>
            <p className="text-gray-600 mt-2">
              {member.firstName} {member.lastName}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={member.isActiveMember ? "default" : "secondary"}>
              {member.isActiveMember ? 'Membre Actif' : 'Membre Adhérent'}
            </Badge>
            {member.activeMemberManualOverride && (
              <Badge variant="outline" className="text-orange-600 border-orange-600">
                <Settings className="h-3 w-3 mr-1" />
                Manuel
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Vue d'ensemble du profil */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations de base */}
          <Card className="lg:col-span-1">
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto">
                <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">
                  {member.firstName[0]}{member.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="mt-4">
                {member.firstName} {member.lastName}
              </CardTitle>
              <div className="flex justify-center gap-2 mt-2">
                <Badge variant="outline">
                  {member.role === 'MEMBER' ? 'Membre' : member.role}
                </Badge>
                {member.isValidMember ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    Validé
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    En attente
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center text-sm">
                  <Mail className="h-4 w-4 mr-3 text-gray-400" />
                  <span>{member.email}</span>
                </div>
                {member.phone && (
                  <div className="flex items-center text-sm">
                    <Phone className="h-4 w-4 mr-3 text-gray-400" />
                    <span>{member.phone}</span>
                  </div>
                )}
                {member.address && (
                  <div className="flex items-center text-sm">
                    <MapPin className="h-4 w-4 mr-3 text-gray-400" />
                    <span>{member.address}</span>
                  </div>
                )}
                <div className="flex items-center text-sm">
                  <Calendar className="h-4 w-4 mr-3 text-gray-400" />
                  <span>Membre depuis {member.joinDate ? new Date(member.joinDate).toLocaleDateString('fr-FR') : 'N/A'}</span>
                </div>
                {member.profession && (
                  <div className="flex items-center text-sm">
                    <Building className="h-4 w-4 mr-3 text-gray-400" />
                    <span>{member.profession}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Onglets d'informations détaillées */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Informations</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="activities">Activités</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="h-5 w-5 mr-2 text-blue-600" />
                      Informations personnelles
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Nom</label>
                          <p className="text-sm">{member.lastName}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Prénom</label>
                          <p className="text-sm">{member.firstName}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Email</label>
                          <p className="text-sm">{member.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Téléphone</label>
                          <p className="text-sm">{member.phone || 'Non renseigné'}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Numéro de membre</label>
                          <p className="text-sm">{member.memberNumber || 'Non attribué'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Promotion</label>
                          <p className="text-sm">{member.graduationYear || 'Non renseignée'}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Profession</label>
                          <p className="text-sm">{member.profession || 'Non renseignée'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Entreprise</label>
                          <p className="text-sm">{member.company || 'Non renseignée'}</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Adresse</label>
                        <p className="text-sm">{member.address || 'Non renseignée'}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Ville</label>
                          <p className="text-sm">{member.city || 'Non renseignée'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Pays</label>
                          <p className="text-sm">{member.country || 'Non renseigné'}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Statut</label>
                          <p className="text-sm">{member.memberStatus || 'Non défini'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Rôle</label>
                          <p className="text-sm">{member.role === 'MEMBER' ? 'Membre' : member.role}</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Notes du statut actif</label>
                        <p className="text-sm">{member.activeMemberNotes || 'Aucune note'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="transactions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                      Historique des transactions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-center text-gray-500 py-8">
                      Aucune transaction disponible pour le moment
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activities" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <History className="h-5 w-5 mr-2 text-blue-600" />
                      Activités récentes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-sm">
                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                          <span className="text-gray-600">Compte créé</span>
                          <span className="text-gray-900">{member.createdAt ? new Date(member.createdAt).toLocaleDateString('fr-FR') : 'N/A'}</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                          <span className="text-gray-600">Dernière modification</span>
                          <span className="text-gray-900">{member.updatedAt ? new Date(member.updatedAt).toLocaleDateString('fr-FR') : 'N/A'}</span>
                        </div>
                        {member.lastLogin && (
                          <div className="flex items-center justify-between py-2">
                            <span className="text-gray-600">Dernière connexion</span>
                            <span className="text-gray-900">{new Date(member.lastLogin).toLocaleDateString('fr-FR')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Actions pour les administrateurs */}
        {canEdit && (
          <div className="flex gap-4">
            <Button asChild>
              <Link href={`/dashboard/members/edit/${member.id}`}>
                <Settings className="h-4 w-4 mr-2" />
                Modifier le membre
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
