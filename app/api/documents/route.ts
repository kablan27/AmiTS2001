

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    console.log('🔄 Récupération des documents depuis la base de données...');

    // Récupérer les documents depuis la base de données
    const documentsFromDb = await prisma.document.findMany({
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    console.log('📄 Documents trouvés en base:', documentsFromDb.length);

    // Transformer les données pour l'interface
    const documents = documentsFromDb.map((doc) => ({
      id: doc.id,
      name: doc.title,
      type: doc.type,
      category: doc.category || 'Non classé',
      size: doc.fileSize ? `${Math.round(doc.fileSize / 1024)} KB` : 'Inconnu',
      format: doc.fileName ? doc.fileName.split('.').pop()?.toUpperCase() || 'Inconnu' : 'Inconnu',
      uploadedBy: `${doc.uploadedBy.firstName} ${doc.uploadedBy.lastName}`,
      uploadDate: doc.createdAt.toISOString(),
      downloads: 0, // À implémenter avec un système de tracking
      visibility: doc.isPublic ? 'PUBLIC' : 'MEMBERS',
      description: doc.description || 'Aucune description disponible',
      downloadUrl: `/api/documents/${doc.id}/download`,
      previewUrl: `/api/documents/${doc.id}/preview`,
      fileUrl: doc.fileUrl,
      fileName: doc.fileName,
      tags: doc.tags || [],
    }));

    console.log('✅ Documents transformés pour l\'interface:', documents.length);

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('❌ Error fetching documents:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des documents' },
      { status: 500 }
    );
  }
}
