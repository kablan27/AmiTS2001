
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const prisma = new PrismaClient();

async function initializeDownloadCounts() {
  console.log('📊 Initialisation des compteurs de téléchargements...');
  
  try {
    // Récupérer tous les rapports
    const reports = await prisma.report.findMany();
    
    console.log(`📄 Trouvé ${reports.length} rapports à initialiser`);

    // Initialiser avec des valeurs réalistes basées sur le statut et l'ancienneté
    for (const report of reports) {
      let downloadCount = 0;
      
      // Logique pour déterminer un nombre réaliste de téléchargements
      if (report.status === 'PUBLISHED') {
        // Les rapports publiés ont plus de téléchargements
        const monthsOld = Math.max(1, Math.floor((new Date().getTime() - report.createdAt.getTime()) / (1000 * 60 * 60 * 24 * 30)));
        
        if (report.type === 'ANNUAL') {
          // Les rapports annuels sont plus téléchargés
          downloadCount = Math.floor(Math.random() * 20 + 15) * monthsOld;
        } else if (report.type === 'QUARTERLY') {
          // Les rapports trimestriels ont un intérêt modéré
          downloadCount = Math.floor(Math.random() * 15 + 8) * monthsOld;
        } else if (report.type === 'MONTHLY') {
          // Les rapports mensuels sont consultés régulièrement
          downloadCount = Math.floor(Math.random() * 12 + 5) * monthsOld;
        } else {
          // Rapports personnalisés
          downloadCount = Math.floor(Math.random() * 10 + 3) * monthsOld;
        }
      } else if (report.status === 'IN_PROGRESS') {
        // Quelques téléchargements pour les rapports en cours (tests/previews)
        downloadCount = Math.floor(Math.random() * 3 + 1);
      }
      // Les brouillons restent à 0

      // Mettre à jour le rapport
      const updatedReport = await prisma.report.update({
        where: { id: report.id },
        data: { downloadCount }
      });

      console.log(`✅ ${updatedReport.title}: ${downloadCount} téléchargements (statut: ${report.status})`);
    }

    // Calculer et afficher le total
    const totalDownloads = await prisma.report.aggregate({
      _sum: {
        downloadCount: true
      }
    });

    console.log(`🎉 Initialisation terminée ! Total des téléchargements: ${totalDownloads._sum.downloadCount || 0}`);

  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter si le script est appelé directement
if (require.main === module) {
  initializeDownloadCounts()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { initializeDownloadCounts };
