

import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// GET - Récupérer tous les membres ou un membre spécifique
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('id');
    const activeOnly = searchParams.get('active');

    // Si un ID est fourni, récupérer un membre spécifique
    if (memberId) {
      const member = await prisma.user.findFirst({
        where: {
          id: memberId,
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
      });

      if (!member) {
        return NextResponse.json({ error: 'Membre non trouvé' }, { status: 404 });
      }

      return NextResponse.json({ members: [member] });
    }

    // Construire la condition where
    let whereCondition: any = {
      isSystemAdmin: false // Exclure les admins système
    };

    // Si on veut seulement les membres actifs
    if (activeOnly === 'true') {
      whereCondition = {
        ...whereCondition,
        isValidMember: true,
        memberStatus: {
          in: ['ACTIVE', 'ADHERENT']
        }
      };
    }

    // Récupérer les membres selon les critères
    const members = await prisma.user.findMany({
      where: whereCondition,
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
      orderBy: [
        { lastName: 'asc' },
        { firstName: 'asc' }
      ]
    });

    return NextResponse.json({ members });
  } catch (error) {
    console.error('Erreur lors de la récupération des membres:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST - Créer un nouveau membre
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      address,
      city,
      graduationYear,
      profession,
      company,
      role,
      memberStatus,
      joinDate
    } = body;

    // Validation des champs requis
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({
        error: 'Les champs nom, prénom, email et mot de passe sont requis'
      }, { status: 400 });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return NextResponse.json({
        error: 'Un utilisateur avec cet email existe déjà'
      }, { status: 400 });
    }

    // Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Générer un numéro de membre unique
    const memberCount = await prisma.user.count({
      where: { isSystemAdmin: false }
    });
    const memberNumber = `AMITS-${(memberCount + 1).toString().padStart(4, '0')}`;

    // Créer le nouveau membre
    const newMember = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || null,
        address: address || null,
        city: city || null,
        graduationYear: graduationYear || '2001',
        profession: profession || null,
        company: company || null,
        role: role || 'MEMBER',
        memberStatus: memberStatus || 'ADHERENT',
        memberNumber,
        isValidMember: memberStatus === 'ACTIVE' || role !== 'MEMBER',
        isSystemAdmin: false,
        country: 'Côte d\'Ivoire',
        joinDate: joinDate ? new Date(joinDate) : new Date()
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
        createdAt: true
      }
    });

    return NextResponse.json({
      message: 'Membre créé avec succès',
      member: newMember
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors de la création du membre:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Mettre à jour un membre
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { id, joinDate, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID du membre requis' }, { status: 400 });
    }

    // Vérifier que le membre existe et n'est pas un admin système
    const existingMember = await prisma.user.findFirst({
      where: {
        id,
        isSystemAdmin: false
      }
    });

    if (!existingMember) {
      return NextResponse.json({ error: 'Membre non trouvé' }, { status: 404 });
    }

    // Si l'email est modifié, vérifier qu'il n'existe pas déjà
    if (updateData.email && updateData.email !== existingMember.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: updateData.email.toLowerCase() }
      });

      if (emailExists) {
        return NextResponse.json({
          error: 'Un utilisateur avec cet email existe déjà'
        }, { status: 400 });
      }
      updateData.email = updateData.email.toLowerCase();
    }

    // Si le mot de passe est fourni, le hacher
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    }

    // Si joinDate est fourni, le convertir en Date
    if (joinDate) {
      updateData.joinDate = new Date(joinDate);
    }

    // Mettre à jour isValidMember basé sur le statut et le rôle
    if (updateData.memberStatus || updateData.role) {
      updateData.isValidMember = 
        (updateData.memberStatus === 'ACTIVE' || existingMember.memberStatus === 'ACTIVE') ||
        (updateData.role !== 'MEMBER' || existingMember.role !== 'MEMBER');
    }

    const updatedMember = await prisma.user.update({
      where: { id },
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
        isValidMember: true,
        address: true,
        city: true,
        profession: true,
        company: true,
        joinDate: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      message: 'Membre mis à jour avec succès',
      member: updatedMember
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du membre:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Supprimer un membre
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('id');

    if (!memberId) {
      return NextResponse.json({ error: 'ID du membre requis' }, { status: 400 });
    }

    // Vérifier que le membre existe et n'est pas un admin système
    const existingMember = await prisma.user.findFirst({
      where: {
        id: memberId,
        isSystemAdmin: false
      }
    });

    if (!existingMember) {
      return NextResponse.json({ error: 'Membre non trouvé' }, { status: 404 });
    }

    // Supprimer le membre (cascade supprimera les relations)
    await prisma.user.delete({
      where: { id: memberId }
    });

    return NextResponse.json({
      message: 'Membre supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du membre:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
