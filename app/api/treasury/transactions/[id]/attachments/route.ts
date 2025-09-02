
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canAccessTreasuryModule } from '@/lib/permissions';
import { writeFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const userRole = session.user.role as any;
    const isSystemAdmin = session.user.isSystemAdmin;
    
    if (!isSystemAdmin && !canAccessTreasuryModule(userRole)) {
      return NextResponse.json(
        { error: 'Accès non autorisé au module trésorerie' },
        { status: 403 }
      );
    }

    // Check if transaction exists
    const transaction = await prisma.transaction.findUnique({
      where: { id: params.id },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction non trouvée' },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      );
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Le fichier est trop volumineux (max 5MB)' },
        { status: 400 }
      );
    }

    // Check file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Type de fichier non autorisé' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const timestamp = Date.now();
    const fileExtension = path.extname(file.name);
    const fileName = `transaction_${params.id}_${timestamp}${fileExtension}`;
    const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'treasury', fileName);

    // Ensure directory exists
    const uploadDir = path.dirname(uploadPath);
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Save file
    await writeFile(uploadPath, buffer);

    // Save attachment record in database
    const attachment = await prisma.transactionAttachment.create({
      data: {
        transactionId: params.id,
        fileName: fileName,
        originalName: file.name,
        fileSize: file.size,
        fileType: file.type,
        filePath: `/uploads/treasury/${fileName}`,
        uploadedById: session.user.id,
      },
    });

    return NextResponse.json({
      attachment,
      message: 'Pièce justificative ajoutée avec succès',
    });

  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'upload du fichier' },
      { status: 500 }
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const userRole = session.user.role as any;
    const isSystemAdmin = session.user.isSystemAdmin;
    
    if (!isSystemAdmin && !canAccessTreasuryModule(userRole)) {
      return NextResponse.json(
        { error: 'Accès non autorisé au module trésorerie' },
        { status: 403 }
      );
    }

    const attachments = await prisma.transactionAttachment.findMany({
      where: {
        transactionId: params.id,
      },
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      attachments,
    });

  } catch (error) {
    console.error('Attachments fetch error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des pièces jointes' },
      { status: 500 }
    );
  }
}
