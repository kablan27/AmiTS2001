import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { ExcelImporter } from '@/lib/import-utils';
import { ImportResult, ImportDataType } from '@/types/import';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Vérification de l'authentification
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ message: 'Non authentifié' }, { status: 401 });
    }

    // Vérification des permissions (admin uniquement)
    if (!session.user?.role || !['ADMIN', 'SYSTEM_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ message: 'Permissions insuffisantes' }, { status: 403 });
    }

    const body = await request.json();
    const { type, data, skipDuplicates = false } = body;
    const importType = type as ImportDataType;

    if (!importType || !data || !Array.isArray(data)) {
      return NextResponse.json({ message: 'Données invalides' }, { status: 400 });
    }

    let result: ImportResult = {
      success: 0,
      errors: 0,
      warnings: 0,
      messages: []
    };

    // Traitement selon le type
    switch (importType) {
      case 'members':
        result = await processMembers(data, skipDuplicates, session.user.id);
        break;
      case 'transactions':
        result = await processTransactions(data, skipDuplicates, session.user.id);
        break;
      case 'events':
        result = await processEvents(data, skipDuplicates, session.user.id);
        break;
      default:
        return NextResponse.json(
          { message: 'Type d\'importation non supporté' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      result
    });

  } catch (error: any) {
    console.error('Erreur lors du traitement:', error);
    return NextResponse.json(
      { 
        message: 'Erreur lors du traitement des données',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

async function processMembers(data: any[], skipDuplicates: boolean, userId: string): Promise<ImportResult> {
  const result: ImportResult = {
    success: 0,
    errors: 0,
    warnings: 0,
    messages: []
  };

  const convertedData = ExcelImporter.convertMemberData(data);
  
  for (const memberData of convertedData) {
    try {
      // Vérifier les doublons par email
      const existingMember = await prisma.user.findUnique({
        where: { email: memberData.email }
      });

      if (existingMember) {
        if (skipDuplicates) {
          result.warnings++;
          result.messages.push(`Membre ${memberData.email} ignoré (doublon)`);
          continue;
        } else {
          result.errors++;
          result.messages.push(`Membre ${memberData.email} existe déjà`);
          continue;
        }
      }

      // Vérifier les doublons par numéro de membre si fourni
      if (memberData.memberNumber) {
        const existingByNumber = await prisma.user.findUnique({
          where: { memberNumber: memberData.memberNumber }
        });

        if (existingByNumber) {
          if (skipDuplicates) {
            result.warnings++;
            result.messages.push(`Membre ${memberData.memberNumber} ignoré (numéro existant)`);
            continue;
          } else {
            result.errors++;
            result.messages.push(`Numéro de membre ${memberData.memberNumber} existe déjà`);
            continue;
          }
        }
      }

      // Générer un mot de passe temporaire
      const temporaryPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcryptjs.hash(temporaryPassword, 10);

      // Générer un numéro de membre si non fourni
      if (!memberData.memberNumber) {
        const memberCount = await prisma.user.count({
          where: { role: { not: 'SYSTEM_ADMIN' } }
        });
        memberData.memberNumber = `MBR${String(memberCount + 1).padStart(4, '0')}`;
      }

      // Créer le membre
      await prisma.user.create({
        data: {
          ...memberData,
          password: hashedPassword
        }
      });

      result.success++;
      result.messages.push(`Membre ${memberData.firstName} ${memberData.lastName} créé avec succès`);

    } catch (error: any) {
      result.errors++;
      result.messages.push(`Erreur pour ${memberData.firstName} ${memberData.lastName}: ${error.message}`);
    }
  }

  return result;
}

async function processTransactions(data: any[], skipDuplicates: boolean, userId: string): Promise<ImportResult> {
  const result: ImportResult = {
    success: 0,
    errors: 0,
    warnings: 0,
    messages: []
  };

  const convertedData = ExcelImporter.convertTransactionData(data);
  
  for (const transactionData of convertedData) {
    try {
      let memberId = null;

      // Rechercher le membre par email ou numéro
      if (transactionData.memberEmail || transactionData.memberNumber) {
        const member = await prisma.user.findFirst({
          where: {
            OR: [
              transactionData.memberEmail ? { email: transactionData.memberEmail } : {},
              transactionData.memberNumber ? { memberNumber: transactionData.memberNumber } : {}
            ].filter(obj => Object.keys(obj).length > 0)
          }
        });

        if (!member && (transactionData.memberEmail || transactionData.memberNumber)) {
          result.errors++;
          result.messages.push(`Membre introuvable: ${transactionData.memberEmail || transactionData.memberNumber}`);
          continue;
        }

        memberId = member?.id || null;
      }

      // Créer la transaction
      const transaction = await prisma.transaction.create({
        data: {
          ...transactionData,
          userId: memberId,
          // Supprimer les champs qui ne sont pas dans le schéma Prisma
          memberEmail: undefined,
          memberNumber: undefined
        }
      });

      result.success++;
      result.messages.push(`Transaction ${transaction.reference} créée avec succès`);

    } catch (error: any) {
      result.errors++;
      result.messages.push(`Erreur pour transaction: ${error.message}`);
    }
  }

  return result;
}

async function processEvents(data: any[], skipDuplicates: boolean, userId: string): Promise<ImportResult> {
  const result: ImportResult = {
    success: 0,
    errors: 0,
    warnings: 0,
    messages: []
  };

  const convertedData = ExcelImporter.convertEventData(data);
  
  for (const eventData of convertedData) {
    try {
      // Vérifier les doublons par titre et date
      const existingEvent = await prisma.event.findFirst({
        where: {
          title: eventData.title,
          date: eventData.date
        }
      });

      if (existingEvent) {
        if (skipDuplicates) {
          result.warnings++;
          result.messages.push(`Événement "${eventData.title}" ignoré (doublon)`);
          continue;
        } else {
          result.errors++;
          result.messages.push(`Événement "${eventData.title}" existe déjà à cette date`);
          continue;
        }
      }

      // Créer l'événement
      const event = await prisma.event.create({
        data: {
          ...eventData,
          createdBy: userId
        }
      });

      result.success++;
      result.messages.push(`Événement "${event.title}" créé avec succès`);

    } catch (error: any) {
      result.errors++;
      result.messages.push(`Erreur pour événement "${eventData.title}": ${error.message}`);
    }
  }

  return result;
}