

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: { id: string }
}

// GET - Récupérer un document spécifique
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    console.log('🔄 Récupération du document:', params.id);

    const document = await prisma.document.findUnique({
      where: { id: params.id },
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
    
    if (!document) {
      return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
    }

    // Transformer les données pour l'interface
    const documentFormatted = {
      id: document.id,
      name: document.title,
      title: document.title,
      description: document.description,
      type: document.type,
      category: document.category,
      size: document.fileSize ? `${Math.round(document.fileSize / 1024)} KB` : 'Inconnu',
      format: document.fileName ? document.fileName.split('.').pop()?.toUpperCase() || 'Inconnu' : 'Inconnu',
      uploadedBy: `${document.uploadedBy.firstName} ${document.uploadedBy.lastName}`,
      uploadDate: document.createdAt.toISOString(),
      lastUpdated: document.updatedAt.toISOString(),
      downloads: 0, // À implémenter
      visibility: document.isPublic ? 'PUBLIC' : 'MEMBERS',
      fileUrl: document.fileUrl,
      fileName: document.fileName,
      tags: document.tags || [],
      allowedRoles: document.allowedRoles || [],
      eventDate: document.eventDate?.toISOString(),
      downloadUrl: `/api/documents/${document.id}/download`,
      previewUrl: `/api/documents/${document.id}/preview`,
    };

    console.log('✅ Document récupéré:', documentFormatted.name);

    return NextResponse.json({ document: documentFormatted });
  } catch (error) {
    console.error('❌ Error fetching document:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du document' },
      { status: 500 }
    );
  }
}

// PUT - Modifier un document
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Seuls les administrateurs peuvent modifier des documents' }, { status: 403 });
    }

    const body = await request.json();
    const documentId = params.id;

    console.log('🔄 Modification du document:', documentId, body);

    // Vérifier si le document existe
    const existingDocument = await prisma.document.findUnique({
      where: { id: documentId }
    });

    if (!existingDocument) {
      return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
    }

    // Mettre à jour le document
    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        title: body.title,
        description: body.description,
        type: body.type,
        category: body.category,
        isPublic: body.isPublic || false,
        tags: body.tags || [],
        allowedRoles: body.allowedRoles || [],
        eventDate: body.eventDate ? new Date(body.eventDate) : null,
        updatedAt: new Date()
      },
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    console.log('✅ Document modifié avec succès:', updatedDocument.title);

    return NextResponse.json({ 
      message: 'Document modifié avec succès', 
      document: updatedDocument 
    });
  } catch (error) {
    console.error('❌ Error updating document:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification du document' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer un document
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Seuls les administrateurs peuvent supprimer des documents' }, { status: 403 });
    }

    console.log('🗑️ Suppression du document:', params.id);

    // Vérifier si le document existe
    const existingDocument = await prisma.document.findUnique({
      where: { id: params.id }
    });
    
    if (!existingDocument) {
      return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
    }

    // Supprimer le document de la base de données
    await prisma.document.delete({
      where: { id: params.id }
    });

    console.log('✅ Document supprimé avec succès');
    console.log(`📝 Document ${params.id} supprimé par ${session.user.email}`);

    return NextResponse.json({ 
      success: true,
      message: 'Document supprimé avec succès' 
    });
  } catch (error) {
    console.error('❌ Error deleting document:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du document' },
      { status: 500 }
    );
  }
}
