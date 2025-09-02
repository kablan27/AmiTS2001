
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement depuis le dossier racine de l'app
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const prisma = new PrismaClient();

async function seedReports() {
  console.log('🌱 Seeding des rapports de test...');
  
  try {
    // Trouver l'admin système pour assigner les rapports
    const adminUser = await prisma.user.findFirst({
      where: {
        OR: [
          { isSystemAdmin: true },
          { role: 'SYSTEM_ADMIN' }
        ]
      }
    });

    if (!adminUser) {
      console.log('❌ Aucun administrateur système trouvé');
      return;
    }

    console.log(`✅ Administrateur trouvé: ${adminUser.firstName} ${adminUser.lastName}`);

    // Supprimer les rapports existants pour éviter les doublons
    await prisma.report.deleteMany();
    console.log('🗑️ Rapports existants supprimés');

    // Créer des rapports de test
    const reports = [
      {
        title: 'Rapport Financier Mensuel - Octobre 2024',
        type: 'MONTHLY' as const,
        period: '2024-10',
        status: 'PUBLISHED' as const,
        data: {
          generationType: 'financial-monthly',
          periodType: 'last-month',
          summary: {
            totalRevenue: 2450000,
            totalExpenses: 1890000,
            netIncome: 560000,
            transactionCount: 45
          }
        },
        generatedById: adminUser.id
      },
      {
        title: 'Rapport Trimestriel Q3 2024',
        type: 'QUARTERLY' as const,
        period: 'Q3 2024',
        status: 'PUBLISHED' as const,
        data: {
          generationType: 'financial-quarterly',
          periodType: 'last-quarter',
          summary: {
            totalRevenue: 7200000,
            totalExpenses: 5400000,
            netIncome: 1800000,
            transactionCount: 134
          }
        },
        generatedById: adminUser.id
      },
      {
        title: 'Rapport Annuel 2023',
        type: 'ANNUAL' as const,
        period: '2023',
        status: 'PUBLISHED' as const,
        data: {
          generationType: 'financial-annual',
          periodType: 'last-year',
          summary: {
            totalRevenue: 24500000,
            totalExpenses: 19800000,
            netIncome: 4700000,
            transactionCount: 456
          }
        },
        generatedById: adminUser.id
      },
      {
        title: 'Rapport des Membres - Novembre 2024',
        type: 'CUSTOM' as const,
        period: '2024-11',
        status: 'DRAFT' as const,
        data: {
          generationType: 'membership',
          periodType: 'current-month',
          summary: {
            totalMembers: 245,
            activeMembers: 198,
            newMembers: 12,
            pendingValidations: 8
          }
        },
        generatedById: adminUser.id
      },
      {
        title: 'Rapport d\'Activités Q4 2024',
        type: 'CUSTOM' as const,
        period: 'Q4 2024',
        status: 'IN_PROGRESS' as const,
        data: {
          generationType: 'activities',
          periodType: 'current-quarter',
          summary: {
            eventsOrganized: 8,
            totalParticipants: 287,
            documentsPublished: 15,
            aidsDistributed: 12
          }
        },
        generatedById: adminUser.id
      },
      {
        title: 'Rapport Financier - Novembre 2024',
        type: 'MONTHLY' as const,
        period: '2024-11',
        status: 'DRAFT' as const,
        data: {
          generationType: 'financial-monthly',
          periodType: 'current-month',
          summary: {
            totalRevenue: 1890000,
            totalExpenses: 1450000,
            netIncome: 440000,
            transactionCount: 32
          }
        },
        generatedById: adminUser.id
      }
    ];

    // Créer chaque rapport
    for (const reportData of reports) {
      const report = await prisma.report.create({
        data: reportData
      });
      console.log(`✅ Rapport créé: ${report.title} (ID: ${report.id})`);
    }

    console.log(`🎉 ${reports.length} rapports de test créés avec succès !`);

  } catch (error) {
    console.error('❌ Erreur lors du seeding des rapports:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le seeding si le script est appelé directement
if (require.main === module) {
  seedReports()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedReports };
