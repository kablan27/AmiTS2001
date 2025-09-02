

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Seuls les administrateurs système peuvent importer des membres
    if (!session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const { members } = await request.json();

    if (!Array.isArray(members) || members.length === 0) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    let imported = 0;
    let errors: string[] = [];

    for (const memberData of members) {
      try {
        // Validation
        if (!memberData.firstName?.trim() || !memberData.lastName?.trim() || !memberData.email?.trim()) {
          errors.push(`Membre ${memberData.email || 'inconnu'}: champs requis manquants`);
          continue;
        }

        // Vérifier si l'email existe déjà
        const existingUser = await prisma.user.findUnique({
          where: { email: memberData.email.toLowerCase() }
        });

        if (existingUser) {
          errors.push(`Email ${memberData.email} déjà utilisé`);
          continue;
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(memberData.password || 'amits2001', 12);

        // Créer le membre
        await prisma.user.create({
          data: {
            firstName: memberData.firstName.trim(),
            lastName: memberData.lastName.trim(),
            email: memberData.email.toLowerCase().trim(),
            password: hashedPassword,
            phone: memberData.phone?.trim() || null,
            profession: memberData.profession?.trim() || null,
            role: memberData.role || 'MEMBER',
            memberStatus: memberData.memberStatus || 'FOUNDER',
            graduationYear: memberData.graduationYear || '2001',
            joinDate: memberData.joinDate ? new Date(memberData.joinDate) : new Date('2020-03-07'),
            isValidMember: true,
            isSystemAdmin: false,
            country: 'Côte d\'Ivoire'
          }
        });

        imported++;
      } catch (error) {
        console.error(`Erreur lors de la création du membre ${memberData.email}:`, error);
        errors.push(`Erreur pour ${memberData.email}: ${error instanceof Error ? error.message : 'erreur inconnue'}`);
      }
    }

    return NextResponse.json({
      imported,
      errors,
      total: members.length
    });

  } catch (error) {
    console.error('Erreur lors de l\'import en lot des membres:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

