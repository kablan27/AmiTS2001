import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ExcelImporter } from '@/lib/import-utils';
import { ImportDataType } from '@/types/import';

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

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;
    const hasHeader = formData.get('hasHeader') === 'true';
    
    if (!file) {
      return NextResponse.json({ message: 'Aucun fichier fourni' }, { status: 400 });
    }

    const importType = type as ImportDataType;
    
    if (!importType || !['members', 'transactions', 'events'].includes(importType)) {
      return NextResponse.json({ message: 'Type d\'importation invalide' }, { status: 400 });
    }

    // Vérifier le type de fichier
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/octet-stream'
    ];
    
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/)) {
      return NextResponse.json(
        { message: 'Seuls les fichiers Excel (.xlsx, .xls) sont autorisés' },
        { status: 400 }
      );
    }

    // Vérifier la taille du fichier (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { message: 'Le fichier ne peut pas dépasser 10MB' },
        { status: 400 }
      );
    }

    // Convertir le fichier en buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse du fichier Excel
    const data = ExcelImporter.parseExcelFile(buffer);
    
    if (data.length === 0) {
      return NextResponse.json({ message: 'Le fichier est vide' }, { status: 400 });
    }

    // Validation selon le type
    let validationResult;
    switch (importType) {
      case 'members':
        validationResult = ExcelImporter.validateMembers(data, hasHeader);
        break;
      case 'transactions':
        validationResult = ExcelImporter.validateTransactions(data, hasHeader);
        break;
      case 'events':
        validationResult = ExcelImporter.validateEvents(data, hasHeader);
        break;
      default:
        return NextResponse.json(
          { message: 'Type d\'importation non supporté' },
          { status: 400 }
        );
    }

    // Retourner le résultat de la validation
    return NextResponse.json({
      success: true,
      data: {
        totalRows: data.length - (hasHeader ? 1 : 0),
        validRows: validationResult.data.length,
        errors: validationResult.errors,
        isValid: validationResult.isValid,
        preview: validationResult.data.slice(0, 5), // Aperçu des 5 premiers éléments
        validData: validationResult.data, // Toutes les données validées
      }
    });

  } catch (error: any) {
    console.error('Erreur lors de l\'upload:', error);
    return NextResponse.json(
      { 
        message: 'Erreur lors du traitement du fichier',
        details: error.message 
      },
      { status: 500 }
    );
  }
}