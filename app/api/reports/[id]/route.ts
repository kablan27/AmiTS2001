
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const reportId = params.id;
    
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        generatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!report) {
      return NextResponse.json({ error: 'Rapport non trouvé' }, { status: 404 });
    }

    return NextResponse.json({
      report: {
        id: report.id,
        title: report.title,
        type: report.type,
        period: report.period,
        status: report.status,
        data: report.data,
        generatedBy: `${report.generatedBy.firstName} ${report.generatedBy.lastName}`,
        generatedById: report.generatedBy.id,
        generatedDate: report.createdAt.toISOString(),
        updatedDate: report.updatedAt.toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du rapport' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const reportId = params.id;
    const { title, type, period, status, data } = await request.json();

    console.log('🔧 Modification du rapport:', reportId, { title, type, period, status });

    // Vérifier si le rapport existe
    const existingReport = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!existingReport) {
      return NextResponse.json({ error: 'Rapport non trouvé' }, { status: 404 });
    }

    // Mettre à jour le rapport
    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        ...(title && { title }),
        ...(type && { type }),
        ...(period && { period }),
        ...(status && { status }),
        ...(data && { data })
      },
      include: {
        generatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    console.log('✅ Rapport modifié avec succès');

    return NextResponse.json({
      report: {
        id: updatedReport.id,
        title: updatedReport.title,
        type: updatedReport.type,
        period: updatedReport.period,
        status: updatedReport.status,
        data: updatedReport.data,
        generatedBy: `${updatedReport.generatedBy.firstName} ${updatedReport.generatedBy.lastName}`,
        generatedById: updatedReport.generatedBy.id,
        generatedDate: updatedReport.createdAt.toISOString(),
        updatedDate: updatedReport.updatedAt.toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la modification du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification du rapport' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const reportId = params.id;

    console.log('🗑️ Suppression du rapport:', reportId);

    // Vérifier si le rapport existe
    const existingReport = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!existingReport) {
      return NextResponse.json({ error: 'Rapport non trouvé' }, { status: 404 });
    }

    // Supprimer le rapport
    await prisma.report.delete({
      where: { id: reportId }
    });

    console.log('✅ Rapport supprimé avec succès');

    return NextResponse.json({ 
      message: 'Rapport supprimé avec succès',
      success: true 
    });

  } catch (error) {
    console.error('❌ Erreur lors de la suppression du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du rapport' },
      { status: 500 }
    );
  }
}
