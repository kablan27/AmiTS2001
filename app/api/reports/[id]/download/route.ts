
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const reportId = params.id;

    console.log('📥 Enregistrement du téléchargement pour le rapport:', reportId);

    // Vérifier si le rapport existe et est publié
    const report = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      return NextResponse.json({ error: 'Rapport non trouvé' }, { status: 404 });
    }

    if (report.status !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Le rapport doit être publié pour être téléchargé' }, { status: 400 });
    }

    // Incrémenter le compteur de téléchargements
    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        downloadCount: {
          increment: 1
        }
      }
    });

    console.log(`✅ Compteur de téléchargements mis à jour: ${updatedReport.downloadCount} pour le rapport "${report.title}"`);

    return NextResponse.json({
      success: true,
      downloadCount: updatedReport.downloadCount,
      message: 'Téléchargement enregistré'
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'enregistrement du téléchargement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement du téléchargement' },
      { status: 500 }
    );
  }
}
