
import { prisma } from '../lib/db';

async function debugTreasury() {
  try {
    console.log('🔍 Debug des IDs de transactions...');
    
    const transactions = await prisma.transaction.findMany({
      take: 5,
      select: { 
        id: true, 
        reference: true, 
        type: true,
        receipt: {
          select: {
            id: true,
            receiptNumber: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log('📋 Transactions récentes:');
    transactions.forEach((tx, index) => {
      console.log(`${index + 1}. Transaction ID: ${tx.id}`);
      console.log(`   Reference: ${tx.reference}`);
      console.log(`   Type: ${tx.type}`);
      if (tx.receipt) {
        console.log(`   Reçu ID: ${tx.receipt.id}`);
        console.log(`   Reçu Numéro: ${tx.receipt.receiptNumber}`);
      } else {
        console.log(`   Aucun reçu associé`);
      }
      console.log('---');
    });
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugTreasury();
