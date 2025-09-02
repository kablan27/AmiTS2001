
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Fonction pour mapper les types du formulaire vers les enums Prisma DocumentType
function mapTypeToEnum(type: string): 'STATUTES' | 'REGULATION' | 'MEETING_MINUTES' | 'CONVOCATION' | 'INVOICE' | 'RECEIPT' | 'PHOTO' | 'CORRESPONDENCE' | 'OTHER' {
  const typeMapping: { [key: string]: 'STATUTES' | 'REGULATION' | 'MEETING_MINUTES' | 'CONVOCATION' | 'INVOICE' | 'RECEIPT' | 'PHOTO' | 'CORRESPONDENCE' | 'OTHER' } = {
    'REGULATION': 'REGULATION',
    'FINANCIAL': 'INVOICE', // Documents financiers -> INVOICE
    'MEETING': 'MEETING_MINUTES',
    'FORM': 'OTHER',
    'MEDIA': 'PHOTO', // Médias -> PHOTO
    'REPORT': 'OTHER',
    'CONTRACT': 'CORRESPONDENCE', // Contrats -> CORRESPONDENCE
    'OTHER': 'OTHER'
  };
  
  return typeMapping[type] || 'OTHER';
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Vérifier que l'utilisateur est un membre valide ou admin
    if (!session.user.isValidMember && !session.user.isSystemAdmin) {
      return NextResponse.json({ 
        error: 'Seuls les membres actifs peuvent télécharger des documents' 
      }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const type = formData.get('type') as string;
    const visibility = formData.get('visibility') as string;

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Le nom du document est requis' }, { status: 400 });
    }

    if (!category) {
      return NextResponse.json({ error: 'La catégorie est requise' }, { status: 400 });
    }

    if (!type) {
      return NextResponse.json({ error: 'Le type de document est requis' }, { status: 400 });
    }

    // Validation de la taille (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ 
        error: 'Le fichier ne peut pas dépasser 50 MB' 
      }, { status: 400 });
    }

    // Validation du type de fichier
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/gif',
      'video/mp4',
      'video/avi',
      'application/zip',
      'application/x-zip-compressed'
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Type de fichier non autorisé' 
      }, { status: 400 });
    }

    // Créer le dossier uploads s'il n'existe pas
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Générer un nom de fichier unique
    const fileExtension = path.extname(file.name);
    const uniqueFilename = `${uuidv4()}${fileExtension}`;
    const filePath = path.join(uploadsDir, uniqueFilename);

    // Sauvegarder le fichier
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    console.log('💾 Enregistrement du document en base de données...');

    // Sauvegarder le document dans la base de données PostgreSQL
    const newDocument = await prisma.document.create({
      data: {
        title: name.trim(),
        description: description?.trim() || '',
        type: mapTypeToEnum(type),
        fileUrl: `/uploads/${uniqueFilename}`,
        fileName: uniqueFilename,
        fileSize: file.size,
        category: category,
        tags: [], // Peut être étendu plus tard
        isPublic: visibility === 'PUBLIC',
        allowedRoles: visibility === 'PUBLIC' ? [] : ['MEMBER', 'SYSTEM_ADMIN'],
        uploadedById: session.user.id,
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

    console.log('✅ Document sauvegardé avec ID:', newDocument.id);

    // Format du fichier pour l'affichage
    const formatSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Préparer la réponse avec le document formaté pour l'interface
    const documentForInterface = {
      id: newDocument.id,
      name: newDocument.title,
      title: newDocument.title,
      type: newDocument.type,
      category: newDocument.category,
      size: formatSize(file.size),
      format: fileExtension.replace('.', '').toUpperCase(),
      uploadedBy: `${newDocument.uploadedBy?.firstName || ''} ${newDocument.uploadedBy?.lastName || ''}`.trim() || 'Utilisateur inconnu',
      uploadDate: newDocument.createdAt.toISOString().split('T')[0],
      downloads: 0,
      visibility: newDocument.isPublic ? 'PUBLIC' : 'MEMBERS',
      description: newDocument.description,
      fileName: uniqueFilename,
      originalFileName: file.name,
      filePath: `/uploads/${uniqueFilename}`,
      downloadUrl: `/api/documents/${newDocument.id}/download`,
      previewUrl: file.type === 'application/pdf' ? `/api/documents/${newDocument.id}/preview` : null
    };

    console.log('📄 Document uploadé avec succès:', documentForInterface.name);

    return NextResponse.json({
      message: 'Document uploadé avec succès',
      document: documentForInterface
    }, { status: 201 });

  } catch (error) {
    console.error('Error uploading document:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'upload du document' },
      { status: 500 }
    );
  }
}
