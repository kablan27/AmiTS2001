
const { PrismaClient } = require('@prisma/client');

async function checkAdmin() {
  const prisma = new PrismaClient();
  
  try {
    // Vérifier l'utilisateur admin
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@amits2001.org' },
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
    
    console.log('👤 Utilisateur Admin:', admin);
    
    // Vérifier quelques membres
    const members = await prisma.user.findMany({
      where: { isSystemAdmin: false },
      take: 3,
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
    
    console.log('👥 Quelques membres:', members);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdmin();
