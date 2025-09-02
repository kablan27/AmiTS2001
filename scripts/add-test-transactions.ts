
import { PrismaClient, TransactionType, TransactionStatus } from '@prisma/client';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

async function addTestTransactions() {
  try {
    // D'abord, récupérons quelques utilisateurs existants
    const users = await prisma.user.findMany({
      where: { role: 'MEMBER' },
      take: 5
    });

    if (users.length === 0) {
      console.log('Aucun membre trouvé, création de données de test...');
      return;
    }

    console.log(`Trouvé ${users.length} membres`);

    // Créer des transactions de test pour 2024
    const transactions = [];

    // Transactions pour novembre 2024
    for (let i = 0; i < 5; i++) {
      transactions.push({
        type: TransactionType.QUARTERLY_COTISATION,
        status: TransactionStatus.COMPLETED,
        amount: 50000,
        description: `Cotisation trimestrielle Q4 2024 - Membre ${i + 1}`,
        reference: `COT-2024-Q4-${String(i + 1).padStart(3, '0')}`,
        paymentMethod: 'MOBILE_MONEY',
        fiscalYear: '2024',
        quarter: 'Q4',
        userId: users[i % users.length].id,
        transactionDate: new Date('2024-11-15'),
        paidDate: new Date('2024-11-15'),
      });
    }

    // Transactions pour octobre 2024
    for (let i = 0; i < 4; i++) {
      transactions.push({
        type: TransactionType.ADHESION_COTISATION,
        status: TransactionStatus.COMPLETED,
        amount: 25000,
        description: `Cotisation d'adhésion - Nouveau membre ${i + 1}`,
        reference: `ADH-2024-OCT-${String(i + 1).padStart(3, '0')}`,
        paymentMethod: 'BANK_TRANSFER',
        fiscalYear: '2024',
        quarter: 'Q4',
        userId: users[i % users.length].id,
        transactionDate: new Date('2024-10-20'),
        paidDate: new Date('2024-10-20'),
      });
    }

    // Quelques dépenses
    transactions.push({
      type: TransactionType.EXPENSE,
      status: TransactionStatus.COMPLETED,
      amount: 75000,
      description: 'Frais d\'organisation événement networking',
      reference: 'EXP-2024-NOV-001',
      paymentMethod: 'CASH',
      fiscalYear: '2024',
      quarter: 'Q4',
      userId: null, // Dépense générale
      transactionDate: new Date('2024-11-10'),
      paidDate: new Date('2024-11-10'),
    });

    transactions.push({
      type: TransactionType.EXPENSE,
      status: TransactionStatus.COMPLETED,
      amount: 120000,
      description: 'Matériel de bureau et fournitures',
      reference: 'EXP-2024-OCT-001',
      paymentMethod: 'BANK_TRANSFER',
      fiscalYear: '2024',
      quarter: 'Q4',
      userId: null,
      transactionDate: new Date('2024-10-05'),
      paidDate: new Date('2024-10-05'),
    });

    // Aides financières
    transactions.push({
      type: TransactionType.FINANCIAL_AID,
      status: TransactionStatus.COMPLETED,
      amount: 50000,
      description: 'Aide financière - Circonstances difficiles',
      reference: 'AID-2024-NOV-001',
      paymentMethod: 'MOBILE_MONEY',
      fiscalYear: '2024',
      quarter: 'Q4',
      userId: users[0].id,
      transactionDate: new Date('2024-11-25'),
      paidDate: new Date('2024-11-25'),
    });

    console.log(`Création de ${transactions.length} transactions de test...`);

    // Insérer les transactions
    for (const transaction of transactions) {
      await prisma.transaction.create({
        data: transaction,
      });
    }

    console.log('Transactions de test créées avec succès !');

    // Afficher le résumé
    const summary = await prisma.transaction.groupBy({
      by: ['type', 'status'],
      _sum: {
        amount: true,
      },
      _count: true,
    });

    console.log('\nRésumé des transactions par type:');
    summary.forEach((item) => {
      console.log(`${item.type} (${item.status}): ${item._count} transactions, ${item._sum.amount} FCFA`);
    });

  } catch (error) {
    console.error('Erreur lors de la création des transactions de test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addTestTransactions();
