
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    console.log('🔍 Récupération des rapports...');

    // Récupérer tous les rapports avec les informations de l'utilisateur qui les a générés
    const reports = await prisma.report.findMany({
      include: {
        generatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`✅ Trouvé ${reports.length} rapports`);

    // Calculer les statistiques
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const publishedReports = reports.filter(r => r.status === 'PUBLISHED');
    const currentMonthReports = reports.filter(r => {
      const reportDate = new Date(r.createdAt);
      return reportDate.getMonth() === currentMonth && reportDate.getFullYear() === currentYear;
    });

    // Calculer le nombre total de téléchargements depuis la base de données
    const totalDownloads = reports.reduce((total, report) => total + (report.downloadCount || 0), 0);

    const stats = {
      totalReports: reports.length,
      publishedReports: publishedReports.length,
      currentMonthReports: currentMonthReports.length,
      totalDownloads
    };

    // Formatter les rapports pour l'interface
    const formattedReports = reports.map(report => ({
      id: report.id,
      title: report.title,
      type: report.type,
      period: report.period,
      status: report.status,
      data: report.data,
      downloadCount: report.downloadCount,
      generatedBy: `${report.generatedBy.firstName} ${report.generatedBy.lastName}`,
      generatedById: report.generatedBy.id,
      generatedDate: report.createdAt.toISOString(),
      updatedDate: report.updatedAt.toISOString()
    }));

    return NextResponse.json({
      reports: formattedReports,
      stats
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des rapports:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des rapports' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { title, type, period, data } = await request.json();

    if (!title || !type || !period) {
      return NextResponse.json(
        { error: 'Titre, type et période sont requis' },
        { status: 400 }
      );
    }

    console.log('🔧 Création d\'un nouveau rapport:', { title, type, period });

    const newReport = await prisma.report.create({
      data: {
        title,
        type,
        period,
        data: data || {},
        generatedById: session.user.id,
        status: 'DRAFT'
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

    console.log('✅ Nouveau rapport créé avec l\'ID:', newReport.id);

    return NextResponse.json({
      report: {
        id: newReport.id,
        title: newReport.title,
        type: newReport.type,
        period: newReport.period,
        status: newReport.status,
        data: newReport.data,
        generatedBy: `${newReport.generatedBy.firstName} ${newReport.generatedBy.lastName}`,
        generatedById: newReport.generatedBy.id,
        generatedDate: newReport.createdAt.toISOString(),
        updatedDate: newReport.updatedAt.toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la création du rapport:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du rapport' },
      { status: 500 }
    );
  }
}
