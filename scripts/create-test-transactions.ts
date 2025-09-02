
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestTransactions() {
  try {
    console.log('🚀 Création de transactions de test...');

    // Get some users (members) to associate with transactions
    const users = await prisma.user.findMany({
      where: {
        memberStatus: 'ACTIVE',
      },
      take: 10,
    });

    if (users.length === 0) {
      console.log('❌ Aucun membre trouvé. Créez d\'abord des membres de test.');
      return;
    }

    const transactions = [
      {
        type: 'ADHESION_COTISATION',
        status: 'COMPLETED',
        amount: 25000,
        description: 'Cotisation d\'adhésion pour l\'année 2024',
        fiscalYear: '2024',
        quarter: 'Q1',
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'TRF-20240115-001',
        userId: users[0]?.id,
        transactionDate: new Date('2024-01-15'),
        paidDate: new Date('2024-01-15'),
      },
      {
        type: 'QUARTERLY_COTISATION',
        status: 'COMPLETED',
        amount: 15000,
        description: 'Cotisation trimestrielle Q1 2024',
        fiscalYear: '2024',
        quarter: 'Q1',
        paymentMethod: 'MOBILE_MONEY',
        paymentReference: 'MM-20240220-002',
        userId: users[1]?.id,
        transactionDate: new Date('2024-02-20'),
        paidDate: new Date('2024-02-20'),
      },
      {
        type: 'DONATION',
        status: 'COMPLETED',
        amount: 50000,
        description: 'Don pour l\'organisation de la journée culturelle',
        fiscalYear: '2024',
        quarter: 'Q1',
        paymentMethod: 'CASH',
        userId: users[2]?.id,
        transactionDate: new Date('2024-03-10'),
        paidDate: new Date('2024-03-10'),
      },
      {
        type: 'EXPENSE',
        status: 'COMPLETED',
        amount: 35000,
        description: 'Achat de matériel pour l\'événement annuel',
        fiscalYear: '2024',
        quarter: 'Q1',
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'EXP-20240325-003',
        userId: null, // Dépense générale
        transactionDate: new Date('2024-03-25'),
        paidDate: new Date('2024-03-25'),
      },
      {
        type: 'QUARTERLY_COTISATION',
        status: 'PENDING',
        amount: 15000,
        description: 'Cotisation trimestrielle Q2 2024',
        fiscalYear: '2024',
        quarter: 'Q2',
        paymentMethod: null,
        paymentReference: null,
        userId: users[3]?.id,
        transactionDate: new Date('2024-04-01'),
        paidDate: null,
      },
      {
        type: 'FINANCIAL_AID',
        status: 'COMPLETED',
        amount: 100000,
        description: 'Aide financière pour frais médicaux',
        fiscalYear: '2024',
        quarter: 'Q1',
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'AID-20240315-004',
        userId: users[4]?.id,
        transactionDate: new Date('2024-03-15'),
        paidDate: new Date('2024-03-15'),
      },
    ];

    for (let i = 0; i < transactions.length; i++) {
      const transactionData = transactions[i];
      
      console.log(`Création de la transaction ${i + 1}/${transactions.length}...`);
      
      const transaction = await prisma.transaction.create({
        data: transactionData as any,
      });

      // Create receipt for completed transactions (except expenses)
      if (transaction.status === 'COMPLETED' && !['EXPENSE', 'FINANCIAL_AID'].includes(transaction.type)) {
        await prisma.receipt.create({
          data: {
            transactionId: transaction.id,
            receiptNumber: `REC-2024-${String(i + 1).padStart(3, '0')}`,
            issueDate: transaction.paidDate || transaction.transactionDate,
          },
        });
        console.log(`  ✅ Reçu créé pour la transaction ${transaction.reference}`);
      }

      console.log(`  ✅ Transaction créée: ${transaction.reference}`);
    }

    console.log('🎉 Transactions de test créées avec succès!');

    // Display summary
    const totalTransactions = await prisma.transaction.count();
    const totalReceipts = await prisma.receipt.count();

    console.log(`📊 Résumé:`);
    console.log(`   - Total transactions: ${totalTransactions}`);
    console.log(`   - Total reçus: ${totalReceipts}`);

  } catch (error) {
    console.error('❌ Erreur lors de la création des transactions:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestTransactions();
