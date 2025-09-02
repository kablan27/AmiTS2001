
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import EditMemberForm from './edit-member-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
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
  address?: string;
  city?: string;
  profession?: string;
  company?: string;
  isValidMember: boolean;
  joinDate?: string;
}

async function getMember(id: string): Promise<Member | null> {
  const prisma = new PrismaClient();
  try {
    const member = await prisma.user.findUnique({
      where: { id },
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
        address: true,
        city: true,
        profession: true,
        company: true,
        isValidMember: true,
        joinDate: true,
      }
    });

    if (!member) return null;

    return {
      ...member,
      phone: member.phone || '',
      memberNumber: member.memberNumber || '',
      graduationYear: member.graduationYear || '',
      address: member.address || '',
      city: member.city || '',
      profession: member.profession || '',
      company: member.company || '',
      joinDate: member.joinDate?.toISOString(),
    } as Member;
  } catch (error) {
    console.error('Erreur lors de la récupération du membre:', error);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

export default async function EditMemberPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user?.isSystemAdmin) {
    redirect('/auth/signin');
  }

  const member = await getMember(params.id);
  
  if (!member) {
    redirect('/dashboard/members');
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/members">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Modifier le Membre</h1>
          <p className="text-gray-600 mt-2">
            Modifiez les informations de {member.firstName} {member.lastName}
          </p>
        </div>
      </div>

      {/* Formulaire de modification */}
      <Card>
        <CardHeader>
          <CardTitle>Informations du Membre</CardTitle>
        </CardHeader>
        <CardContent>
          <EditMemberForm member={member} />
        </CardContent>
      </Card>
    </div>
  );
}
