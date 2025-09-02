
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

async function testReportGeneration() {
  try {
    console.log('=== Test de génération de rapports ===\n');

    // Créer un rapport mensuel pour novembre 2024
    console.log('1. Test de génération d\'un rapport mensuel pour novembre 2024...');
    
    // Calculer les dates
    const startDate = new Date(2024, 10, 1); // Novembre (mois 10 en JavaScript)
    const endDate = new Date(2024, 10, 30, 23, 59, 59);
    
    console.log(`Période: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`);
    
    // Récupérer les transactions pour novembre 2024
    const transactions = await prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    console.log(`Transactions trouvées: ${transactions.length}`);

    // Calculer les statistiques
    const incomeTypes = ['ADHESION_COTISATION', 'QUARTERLY_COTISATION', 'EXCEPTIONAL_COTISATION', 'DONATION'];
    const expenseTypes = ['EXPENSE', 'FINANCIAL_AID'];

    const income = transactions
      .filter(t => incomeTypes.includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => expenseTypes.includes(t.type))
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    console.log(`\nStatistiques calculées:`);
    console.log(`- Revenus: ${income.toLocaleString()} FCFA`);
    console.log(`- Dépenses: ${expenses.toLocaleString()} FCFA`);
    console.log(`- Solde: ${balance.toLocaleString()} FCFA`);

    // Analyser les transactions par type
    const typeBreakdown = transactions.reduce((acc: any, transaction) => {
      const type = transaction.type;
      if (!acc[type]) {
        acc[type] = {
          amount: 0,
          count: 0,
          isIncome: incomeTypes.includes(type)
        };
      }
      
      acc[type].amount += transaction.amount;
      acc[type].count++;
      
      return acc;
    }, {});

    console.log('\nRépartition par type:');
    Object.keys(typeBreakdown).forEach(type => {
      const data = typeBreakdown[type];
      const typeLabel = data.isIncome ? '(Revenus)' : '(Dépenses)';
      console.log(`- ${type} ${typeLabel}: ${data.count} transactions, ${data.amount.toLocaleString()} FCFA`);
    });

    // Créer le rapport dans la base de données (test)
    console.log('\n2. Test de création de rapport dans la base de données...');
    
    // Récupérer un utilisateur admin pour le test
    const adminUser = await prisma.user.findFirst({
      where: { 
        OR: [
          { role: 'SYSTEM_ADMIN' },
          { isSystemAdmin: true }
        ]
      }
    });

    if (!adminUser) {
      console.log('Aucun utilisateur admin trouvé. Création d\'un utilisateur de test...');
      
      const testAdmin = await prisma.user.create({
        data: {
          email: 'test-admin@amits.org',
          password: 'temp-password',
          firstName: 'Admin',
          lastName: 'Test',
          role: 'SYSTEM_ADMIN',
          isSystemAdmin: true,
        }
      });
      
      console.log('Utilisateur admin de test créé');
    }

    const report = await prisma.report.create({
      data: {
        title: 'Rapport Mensuel - Novembre 2024 (Test)',
        type: 'MONTHLY',
        period: '2024-11',
        status: 'PUBLISHED',
        data: {
          summary: {
            income,
            expenses,
            balance,
            transactions: transactions.length,
            period: {
              start: startDate.toISOString(),
              end: endDate.toISOString()
            }
          },
          transactions: transactions.map(t => ({
            id: t.id,
            date: t.transactionDate.toISOString(),
            type: t.type,
            amount: t.amount,
            description: t.description,
            reference: t.reference,
            status: t.status,
            memberName: t.user ? `${t.user.firstName} ${t.user.lastName}` : null,
            paymentMethod: t.paymentMethod
          })),
          typeBreakdown
        },
        generatedById: adminUser?.id || (await prisma.user.findFirst({ where: { isSystemAdmin: true } }))!.id,
      },
    });

    console.log(`\nRapport créé avec succès !`);
    console.log(`- ID: ${report.id}`);
    console.log(`- Titre: ${report.title}`);
    console.log(`- Type: ${report.type}`);
    console.log(`- Période: ${report.period}`);
    console.log(`- Statut: ${report.status}`);

    // Vérifier que le rapport a été créé
    const createdReport = await prisma.report.findUnique({
      where: { id: report.id },
      include: {
        generatedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (createdReport) {
      console.log(`\n3. Vérification du rapport créé:`);
      console.log(`- Généré par: ${createdReport.generatedBy.firstName} ${createdReport.generatedBy.lastName}`);
      console.log(`- Date de création: ${createdReport.createdAt.toLocaleDateString()}`);
      
      // Afficher un extrait des données
      const reportData = createdReport.data as any;
      console.log(`- Nombre de transactions incluses: ${reportData.summary.transactions}`);
      console.log(`- Revenus calculés: ${reportData.summary.income.toLocaleString()} FCFA`);
      console.log(`- Dépenses calculées: ${reportData.summary.expenses.toLocaleString()} FCFA`);
      console.log(`- Solde calculé: ${reportData.summary.balance.toLocaleString()} FCFA`);
    }

    console.log('\n✅ Test de génération de rapport réussi !');
    
    // Lister tous les rapports existants
    const allReports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        generatedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    console.log(`\n📊 Rapports existants dans la base de données (${allReports.length}):`);
    allReports.forEach((report, index) => {
      console.log(`${index + 1}. ${report.title} - ${report.status} (${report.createdAt.toLocaleDateString()})`);
    });

  } catch (error) {
    console.error('❌ Erreur lors du test de génération de rapport:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testReportGeneration();
