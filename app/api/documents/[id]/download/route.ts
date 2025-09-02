

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { lookup } from 'mime-types';

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const documentId = params.id;
    console.log('📥 Téléchargement demandé pour le document:', documentId);

    // Récupérer les informations du document depuis la base de données
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!document) {
      console.log('❌ Document non trouvé:', documentId);
      return NextResponse.json({ error: 'Document non trouvé' }, { status: 404 });
    }

    console.log('📄 Document trouvé:', document.title);

    // Vérifier les permissions
    if (!document.isPublic && !session.user.isValidMember && !session.user.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    // Construire le chemin vers le fichier
    const filePath = path.join(process.cwd(), 'uploads', document.fileName);
    
    console.log('📂 Chemin du fichier:', filePath);

    // Vérifier que le fichier existe sur le serveur
    if (!existsSync(filePath)) {
      console.log('❌ Fichier physique non trouvé:', filePath);
      return NextResponse.json({ error: 'Fichier non trouvé sur le serveur' }, { status: 404 });
    }

    // Lire le fichier
    const fileBuffer = await readFile(filePath);
    console.log('✅ Fichier lu, taille:', fileBuffer.length, 'bytes');

    // Déterminer le type MIME
    const contentType = lookup(document.fileName) || 'application/octet-stream';
    
    // Générer un nom de fichier pour le téléchargement
    const originalExtension = path.extname(document.fileName);
    const downloadFilename = `${document.title.replace(/[^a-zA-Z0-9\s\-_]/g, '')}${originalExtension}`;

    // Enregistrer le téléchargement (incrementer le compteur si nécessaire)
    console.log(`📊 Document "${document.title}" téléchargé par ${session.user.email}`);

    // Retourner le fichier avec les headers appropriés
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${downloadFilename}"`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'private, no-cache',
      },
    });

  } catch (error) {
    console.error('❌ Erreur lors du téléchargement:', error);
    return NextResponse.json(
      { error: 'Erreur lors du téléchargement du document' },
      { status: 500 }
    );
  }
}
