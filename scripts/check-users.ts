
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        memberStatus: true,
        isSystemAdmin: true,
        isValidMember: true,
        memberNumber: true,
      }
    });

    console.log('📊 Total des utilisateurs:', users.length);
    console.log('\n👥 Liste des utilisateurs:');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Statut: ${user.memberStatus}`);
      console.log(`   Admin Système: ${user.isSystemAdmin ? 'Oui' : 'Non'}`);
      console.log(`   Membre Validé: ${user.isValidMember ? 'Oui' : 'Non'}`);
      console.log(`   Numéro: ${user.memberNumber}`);
      console.log('   ---');
    });
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
