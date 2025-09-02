
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

// PUT - Modifier un membre
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const prisma = new PrismaClient();
    const body = await request.json();

    console.log('📝 Données reçues pour modification membre:', {
      id: params.id,
      data: body
    });

    // Vérifier si le membre existe
    const existingMember = await prisma.user.findUnique({
      where: { id: params.id }
    });

    if (!existingMember) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: 'Membre non trouvé' },
        { status: 404 }
      );
    }

    // Préparer les données de mise à jour avec une gestion correcte des champs optionnels
    const updateData: any = {
      firstName: body.firstName?.trim(),
      lastName: body.lastName?.trim(),
      email: body.email?.trim(),
      role: body.role,
      isValidMember: Boolean(body.isValidMember),
      updatedAt: new Date(),
    };

    // Gérer les champs optionnels avec des valeurs nulles/undefined pour les chaînes vides
    if (body.phone !== undefined) {
      updateData.phone = body.phone?.trim() || null;
    }
    
    if (body.memberStatus !== undefined) {
      updateData.memberStatus = body.memberStatus || null;
    }
    
    if (body.memberNumber !== undefined) {
      updateData.memberNumber = body.memberNumber?.trim() || null;
    }
    
    if (body.graduationYear !== undefined) {
      updateData.graduationYear = body.graduationYear?.trim() || null;
    }
    
    if (body.address !== undefined) {
      updateData.address = body.address?.trim() || null;
    }
    
    if (body.city !== undefined) {
      updateData.city = body.city?.trim() || null;
    }
    
    if (body.profession !== undefined) {
      updateData.profession = body.profession?.trim() || null;
    }
    
    if (body.company !== undefined) {
      updateData.company = body.company?.trim() || null;
    }

    // Gérer la date d'adhésion
    if (body.joinDate !== undefined) {
      if (body.joinDate && body.joinDate.trim() !== '') {
        try {
          updateData.joinDate = new Date(body.joinDate);
        } catch (error) {
          console.error('Date invalide:', body.joinDate);
          updateData.joinDate = null;
        }
      } else {
        updateData.joinDate = null;
      }
    }

    console.log('📝 Données de mise à jour préparées:', updateData);

    const updatedMember = await prisma.user.update({
      where: { id: params.id },
      data: updateData,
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
        updatedAt: true
      }
    });

    console.log('✅ Membre mis à jour avec succès:', {
      id: updatedMember.id,
      firstName: updatedMember.firstName,
      lastName: updatedMember.lastName
    });

    await prisma.$disconnect();
    return NextResponse.json(updatedMember);
  } catch (error) {
    console.error('❌ Erreur lors de la modification du membre:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification du membre: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer un membre
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const prisma = new PrismaClient();

    // Vérifier si le membre existe et n'est pas un admin système
    const member = await prisma.user.findUnique({
      where: { id: params.id },
      select: { id: true, isSystemAdmin: true, email: true }
    });

    if (!member) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: 'Membre non trouvé' },
        { status: 404 }
      );
    }

    if (member.isSystemAdmin) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: 'Impossible de supprimer un administrateur système' },
        { status: 403 }
      );
    }

    // Supprimer le membre
    await prisma.user.delete({
      where: { id: params.id }
    });

    await prisma.$disconnect();
    return NextResponse.json({ message: 'Membre supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du membre:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du membre' },
      { status: 500 }
    );
  }
}
