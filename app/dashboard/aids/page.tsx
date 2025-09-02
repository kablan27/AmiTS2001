
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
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
  XCircle,
  Target,
  TrendingUp,
  Trash2
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { AidsPageClient } from '@/components/aids/AidsPageClient';

async function getAids() {
  try {
    console.log('📋 Récupération des programmes d\'aide depuis la base de données...');

    const programs = await prisma.aidProgram.findMany({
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
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ Programmes trouvés:', programs.length);
    return programs;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des programmes:', error);
    return [];
  }
}

async function getAidsStats() {
  try {
    const totalPrograms = await prisma.aidProgram.count();
    const activePrograms = await prisma.aidProgram.count({
      where: { status: 'ACTIVE' }
    });

    const totalTargetAmount = await prisma.aidProgram.aggregate({
      _sum: { targetAmount: true }
    });

    const totalCurrentAmount = await prisma.aidProgram.aggregate({
      _sum: { currentAmount: true }
    });

    const totalBeneficiaries = await prisma.aidApplication.count({
      where: { status: 'APPROVED' }
    });

    const realizationRate = totalTargetAmount._sum.targetAmount && totalCurrentAmount._sum.currentAmount
      ? Math.round((totalCurrentAmount._sum.currentAmount / totalTargetAmount._sum.targetAmount) * 100)
      : 0;

    return {
      totalActiveAids: activePrograms,
      totalBeneficiaries,
      totalCurrentAmount: totalCurrentAmount._sum.currentAmount || 0,
      totalTargetAmount: totalTargetAmount._sum.targetAmount || 0,
      realizationRate,
    };
  } catch (error) {
    console.error('❌ Erreur lors du calcul des statistiques:', error);
    return {
      totalActiveAids: 0,
      totalBeneficiaries: 0,
      totalCurrentAmount: 0,
      totalTargetAmount: 0,
      realizationRate: 0,
    };
  }
}

export default async function AidsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  const [aids, stats] = await Promise.all([
    getAids(),
    getAidsStats(),
  ]);

  return (
    <AidsPageClient 
      initialAids={aids}
      stats={stats}
      userIsSystemAdmin={session.user?.isSystemAdmin || false}
      userName={session.user ? `${session.user.firstName} ${session.user.lastName}` : undefined}
    />
  );
}
