
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (!session.user.isValidMember && !session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const programId = params.id;
    console.log('🔍 Récupération du programme d\'aide:', programId);

    const program = await prisma.aidProgram.findUnique({
      where: { id: programId },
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
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    if (!program) {
      return NextResponse.json({ error: 'Programme non trouvé' }, { status: 404 });
    }

    console.log('✅ Programme trouvé:', program.title);

    return NextResponse.json(program);
  } catch (error) {
    console.error('❌ Erreur lors de la récupération du programme:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du programme' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const programId = params.id;
    const body = await request.json();

    console.log('📝 Modification du programme d\'aide:', programId);

    // Vérifier que le programme existe et les permissions
    const existingProgram = await prisma.aidProgram.findUnique({
      where: { id: programId },
    });

    if (!existingProgram) {
      return NextResponse.json({ error: 'Programme non trouvé' }, { status: 404 });
    }

    if (!session.user.isSystemAdmin && existingProgram.createdBy !== session.user.id) {
      return NextResponse.json({ error: 'Non autorisé à modifier ce programme' }, { status: 403 });
    }

    const {
      title,
      description,
      category,
      status,
      targetAmount,
      currentAmount,
      maxBeneficiaries,
      startDate,
      endDate,
      organizer,
      criteria
    } = body;

    const updatedProgram = await prisma.aidProgram.update({
      where: { id: programId },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(category && { category }),
        ...(status && { status }),
        ...(targetAmount !== undefined && { targetAmount: parseFloat(targetAmount) }),
        ...(currentAmount !== undefined && { currentAmount: parseFloat(currentAmount) }),
        ...(maxBeneficiaries !== undefined && { maxBeneficiaries: maxBeneficiaries ? parseInt(maxBeneficiaries) : null }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(organizer && { organizer }),
        ...(criteria && { criteria }),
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

    console.log('✅ Programme modifié avec succès');

    return NextResponse.json(updatedProgram);
  } catch (error) {
    console.error('❌ Erreur lors de la modification du programme:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification du programme' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const programId = params.id;

    console.log('🗑️ Suppression du programme d\'aide:', programId);

    // Vérifier que le programme existe et les permissions
    const existingProgram = await prisma.aidProgram.findUnique({
      where: { id: programId },
    });

    if (!existingProgram) {
      return NextResponse.json({ error: 'Programme non trouvé' }, { status: 404 });
    }

    if (!session.user.isSystemAdmin && existingProgram.createdBy !== session.user.id) {
      return NextResponse.json({ error: 'Non autorisé à supprimer ce programme' }, { status: 403 });
    }

    // Supprimer le programme (les demandes associées seront supprimées en cascade)
    await prisma.aidProgram.delete({
      where: { id: programId },
    });

    console.log('✅ Programme supprimé avec succès');

    return NextResponse.json({ message: 'Programme supprimé avec succès' });
  } catch (error) {
    console.error('❌ Erreur lors de la suppression du programme:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du programme' },
      { status: 500 }
    );
  }
}
