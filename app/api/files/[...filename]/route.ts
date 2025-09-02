
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { lookup } from 'mime-types';

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string[] } }
) {
  try {
    // Reconstituer le nom de fichier depuis le chemin
    const filename = params.filename.join('/');
    
    if (!filename) {
      return new NextResponse('Fichier non spécifié', { status: 400 });
    }

    // Chemin vers le fichier
    const filePath = path.join(process.cwd(), 'uploads', filename);

    // Vérifier que le fichier existe
    if (!existsSync(filePath)) {
      return new NextResponse('Fichier non trouvé', { status: 404 });
    }

    // Lire le fichier
    const fileBuffer = await readFile(filePath);

    // Déterminer le type MIME
    const contentType = lookup(filename) || 'application/octet-stream';

    // Retourner le fichier avec les headers appropriés
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${path.basename(filename)}"`,
        'Cache-Control': 'public, max-age=31536000',
      },
    });

  } catch (error) {
    console.error('Error serving file:', error);
    return new NextResponse('Erreur serveur', { status: 500 });
  }
}
