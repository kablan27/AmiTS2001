
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

async function testMembersAPI() {
  try {
    console.log('🔍 Test direct de l\'API des membres...\n');
    
    // Récupérer tous les membres comme le fait l'API
    const members = await prisma.user.findMany({
      where: {
        isSystemAdmin: false // Exclure les admins système
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        memberStatus: true,
        memberNumber: true,
        graduationYear: true,
        isValidMember: true,
        address: true,
        city: true,
        profession: true,
        company: true,
        joinDate: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`📊 Résultats de l'API des membres:`);
    console.log(`  - Total de membres trouvés: ${members.length}`);
    console.log(`  - Membres validés: ${members.filter(m => m.isValidMember).length}`);
    console.log(`  - Membres en attente: ${members.filter(m => !m.isValidMember).length}\n`);
    
    if (members.length > 0) {
      console.log('👥 Exemples de membres:');
      members.slice(0, 3).forEach((member, index) => {
        console.log(`  ${index + 1}. ${member.firstName} ${member.lastName} (${member.memberNumber})`);
        console.log(`     Email: ${member.email}`);
        console.log(`     Statut: ${member.memberStatus} - Validé: ${member.isValidMember}`);
        console.log(`     Rôle: ${member.role}\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMembersAPI();
