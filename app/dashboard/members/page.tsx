
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarInitials } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserPlus, Search, Filter, Mail, Phone, Calendar, MapPin, Eye, Edit, Trash2 } from 'lucide-react';
import DeleteMemberDialog from '@/components/delete-member-dialog';
import Link from 'next/link';

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  memberStatus: string;
  memberNumber?: string;
  graduationYear?: string;
  isValidMember: boolean;
  address?: string;
  city?: string;
  profession?: string;
  company?: string;
  joinDate: string;
  createdAt: string;
  updatedAt: string;
}

async function getMembers(): Promise<Member[]> {
  const prisma = new PrismaClient();
  try {
    const members = await prisma.user.findMany({
      where: {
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
        address: true,
        city: true,
        profession: true,
        company: true,
        joinDate: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Convertir les dates en strings pour correspondre à l'interface Member
    return members.map(member => ({
      ...member,
      joinDate: member.joinDate?.toISOString() || new Date().toISOString(),
      createdAt: member.createdAt.toISOString(),
      updatedAt: member.updatedAt.toISOString(),
      phone: member.phone || '',
      memberNumber: member.memberNumber || '',
      graduationYear: member.graduationYear || '',
      address: member.address || '',
      city: member.city || '',
      profession: member.profession || '',
      company: member.company || '',
      memberStatus: member.memberStatus || 'ADHERENT'
    })) as Member[];
  } catch (error) {
    console.error('Erreur lors de la récupération des membres:', error);
    return [];
  } finally {
    await prisma.$disconnect();
  }
}

export default async function MembersPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  const members = await getMembers();

  const getStatusBadge = (status: string, isValidMember: boolean) => {
    if (!isValidMember) {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">En attente</Badge>;
    }
    
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="default" className="bg-green-100 text-green-800">Actif</Badge>;
      case 'ADHERENT':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Adhérent</Badge>;
      case 'HONORARY':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800">Honoraire</Badge>;
      case 'FOUNDER':
        return <Badge variant="outline" className="bg-gold-100 text-gold-800">Fondateur</Badge>;
      case 'SAGE_COMMITTEE':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Comité des Sages</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'PRESIDENT':
        return <Badge className="bg-purple-100 text-purple-800">Président</Badge>;
      case 'ADMIN':
        return <Badge className="bg-red-100 text-red-800">Administrateur</Badge>;
      case 'TREASURER':
        return <Badge className="bg-orange-100 text-orange-800">Trésorier</Badge>;
      case 'SECRETARY_GENERAL':
        return <Badge className="bg-indigo-100 text-indigo-800">Secrétaire Général</Badge>;
      case 'ORGANIZATION_SECRETARY':
        return <Badge className="bg-teal-100 text-teal-800">Secrétaire à l'Organisation</Badge>;
      case 'AUDITOR':
        return <Badge className="bg-pink-100 text-pink-800">Commissaire</Badge>;
      case 'MEMBER':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700">Membre</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Membres</h1>
          <p className="text-gray-600 mt-2">
            Gérez les membres de l'association AmiTS 2001 - INPHB
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" asChild>
          <Link href="/dashboard/members/add">
            <UserPlus className="h-4 w-4 mr-2" />
            Ajouter un membre
          </Link>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Membres</p>
                <p className="text-2xl font-bold text-gray-900">{members.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-green-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Membres Validés</p>
                <p className="text-2xl font-bold text-gray-900">
                  {members.filter((m: Member) => m.isValidMember).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-yellow-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En Attente</p>
                <p className="text-2xl font-bold text-gray-900">
                  {members.filter((m: Member) => !m.isValidMember).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-purple-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Responsables</p>
                <p className="text-2xl font-bold text-gray-900">
                  {members.filter((m: Member) => m.role !== 'MEMBER').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panneau des Membres Actifs */}
      <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardHeader>
          <CardTitle className="flex items-center text-green-800">
            <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
              <div className="h-4 w-4 bg-green-600 rounded-full"></div>
            </div>
            Membres Actifs ({members.filter((m: Member) => m.memberStatus === 'ACTIVE' && m.isValidMember).length})
          </CardTitle>
          <p className="text-sm text-green-700">
            Membres ayant un statut actif et validés par l'administration
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {members
              .filter((member: Member) => member.memberStatus === 'ACTIVE' && member.isValidMember)
              .slice(0, 8) // Limite à 8 membres pour l'affichage du panneau
              .map((member: Member) => (
                <div
                  key={member.id}
                  className="bg-white border border-green-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-green-100 text-green-600 font-semibold text-sm">
                        {member.firstName[0]}{member.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {member.firstName} {member.lastName}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {getRoleBadge(member.role)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Promotion {member.graduationYear}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-green-100">
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-500">
                        <div className="flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {member.email.length > 18 ? member.email.substring(0, 18) + '...' : member.email}
                        </div>
                        {member.phone && (
                          <div className="flex items-center mt-1">
                            <Phone className="h-3 w-3 mr-1" />
                            {member.phone}
                          </div>
                        )}
                      </div>
                      <Button size="sm" variant="outline" asChild className="text-xs px-2 py-1">
                        <Link href={`/dashboard/members/${member.id}`}>
                          <Eye className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
          {members.filter((m: Member) => m.memberStatus === 'ACTIVE' && m.isValidMember).length > 8 && (
            <div className="mt-4 pt-4 border-t border-green-100 text-center">
              <p className="text-sm text-green-700">
                Et {members.filter((m: Member) => m.memberStatus === 'ACTIVE' && m.isValidMember).length - 8} autres membres actifs...
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Rechercher par nom, email..." 
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="ACTIVE">Validé</SelectItem>
                  <SelectItem value="PENDING">En attente</SelectItem>
                  <SelectItem value="ADHERENT">Adhérent</SelectItem>
                  <SelectItem value="HONORARY">Honoraire</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les rôles</SelectItem>
                  <SelectItem value="PRESIDENT">Président</SelectItem>
                  <SelectItem value="TREASURER">Trésorier</SelectItem>
                  <SelectItem value="SECRETARY_GENERAL">Secrétaire Général</SelectItem>
                  <SelectItem value="AUDITOR">Commissaire</SelectItem>
                  <SelectItem value="MEMBER">Membre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des membres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member: Member) => (
          <Card key={member.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-blue-100 text-blue-600 font-semibold">
                    {member.firstName[0]}{member.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg">
                    {member.firstName} {member.lastName}
                  </CardTitle>
                  <div className="flex gap-2 mt-1">
                    {getStatusBadge(member.memberStatus, member.isValidMember)}
                    {getRoleBadge(member.role)}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>{member.phone}</span>
                </div>
                {member.address && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{member.address}</span>
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>Membre depuis {new Date(member.joinDate).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="text-xs text-gray-500 space-y-1">
                  <div>Promotion: {member.graduationYear}</div>
                  {member.profession && <div>Profession: {member.profession}</div>}
                  {member.company && <div>Entreprise: {member.company}</div>}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/members/${member.id}`}>
                      <Eye className="h-3 w-3 mr-1" />
                      Détails
                    </Link>
                  </Button>
                  {session.user?.isSystemAdmin && (
                    <>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/dashboard/members/edit/${member.id}`}>
                          <Edit className="h-3 w-3" />
                        </Link>
                      </Button>
                      <DeleteMemberDialog 
                        memberId={member.id} 
                        memberName={`${member.firstName} ${member.lastName}`}
                      />
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
