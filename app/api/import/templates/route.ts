import { NextRequest, NextResponse } from 'next/server';
import { ExcelImporter } from '@/lib/import-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.nextUrl);
    const type = searchParams.get('type');

    console.log('Demande de téléchargement de template:', type);

    if (!type || !['members', 'transactions', 'events'].includes(type)) {
      return NextResponse.json(
        { message: 'Type de template invalide' },
        { status: 400 }
      );
    }

    let buffer: Buffer;
    let filename: string;

    // Générer le template selon le type
    switch (type) {
      case 'members':
        buffer = ExcelImporter.generateMembersTemplate();
        filename = 'template_membres.xlsx';
        break;
      case 'transactions':
        buffer = ExcelImporter.generateTransactionsTemplate();
        filename = 'template_transactions.xlsx';
        break;
      case 'events':
        buffer = ExcelImporter.generateEventsTemplate();
        filename = 'template_evenements.xlsx';
        break;
      default:
        return NextResponse.json(
          { message: 'Type de template non supporté' },
          { status: 400 }
        );
    }

    // Créer la réponse avec les bons headers pour le téléchargement
    const response = new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

    console.log(`Template généré avec succès: ${filename} (${buffer.length} bytes)`);
    return response;

  } catch (error: any) {
    console.error('Erreur lors de la génération du template:', error);
    return NextResponse.json(
      { 
        message: 'Erreur lors de la génération du template',
        details: error.message 
      },
      { status: 500 }
    );
  }
}