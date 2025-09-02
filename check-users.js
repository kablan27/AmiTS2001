
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('🔍 Vérification des utilisateurs...\n');
    
    const admins = await prisma.user.findMany({
      where: { isSystemAdmin: true },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isSystemAdmin: true,
        isValidMember: true,
        role: true
      }
    });
    
    console.log('👤 Administrateurs système:');
    admins.forEach(admin => {
      console.log(`  - ${admin.firstName} ${admin.lastName} (${admin.email})`);
      console.log(`    ID: ${admin.id}`);
      console.log(`    isSystemAdmin: ${admin.isSystemAdmin}`);
      console.log(`    isValidMember: ${admin.isValidMember}`);
      console.log(`    role: ${admin.role}\n`);
    });
    
    const allMembers = await prisma.user.findMany({
      where: { isSystemAdmin: false },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        memberNumber: true,
        role: true,
        memberStatus: true,
        isValidMember: true
      }
    });
    
    console.log(`👥 Membres normaux (${allMembers.length}):`, );
    console.log(`  - Validés: ${allMembers.filter(m => m.isValidMember).length}`);
    console.log(`  - En attente: ${allMembers.filter(m => !m.isValidMember).length}\n`);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
