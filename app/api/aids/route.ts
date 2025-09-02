
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AidProgramStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (!session.user.isValidMember && !session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    console.log('📋 Récupération des programmes d\'aide...');

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');

    const whereClause: any = {};
    if (status && status !== 'all') {
      whereClause.status = status as AidProgramStatus;
    }
    if (category && category !== 'all') {
      whereClause.category = category;
    }

    const programs = await prisma.aidProgram.findMany({
      where: whereClause,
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

    return NextResponse.json(programs);
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des programmes:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des programmes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Non autorisé - Admin requis' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      category,
      targetAmount,
      maxBeneficiaries,
      startDate,
      endDate,
      organizer,
      criteria,
      beneficiaryType,
      specificBeneficiaries
    } = body;

    console.log('📝 Création d\'un nouveau programme d\'aide:', title);

    if (!title || !description || !category || !targetAmount || !startDate || !endDate) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 });
    }

    const newProgram = await prisma.aidProgram.create({
      data: {
        title,
        description,
        category,
        targetAmount: parseFloat(targetAmount),
        maxBeneficiaries: maxBeneficiaries ? parseInt(maxBeneficiaries) : null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        organizer,
        criteria: criteria || [],
        createdBy: session.user.id,
      },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    console.log('✅ Programme créé avec ID:', newProgram.id);

    return NextResponse.json(newProgram, { status: 201 });
  } catch (error) {
    console.error('❌ Erreur lors de la création du programme:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du programme' },
      { status: 500 }
    );
  }
}
