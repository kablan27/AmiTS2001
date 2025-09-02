
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Accès refusé - Administrateur système requis' },
        { status: 403 }
      );
    }

    const pendingUsers = await prisma.user.findMany({
      where: {
        isValidMember: false,
        isSystemAdmin: false
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        memberStatus: true,
        joinDate: true,
        graduationYear: true,
      },
      orderBy: {
        joinDate: 'asc'
      }
    });

    return NextResponse.json(pendingUsers);
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs en attente:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
