
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const prisma = new PrismaClient();
  
  try {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: 'kablan28@gmail.com' }
    });
    
    if (existingUser) {
      console.log('⚠️ Utilisateur avec cet email existe déjà. Suppression en cours...');
      await prisma.user.delete({
        where: { email: 'kablan28@gmail.com' }
      });
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash('Mayline$2016%', 10);
    
    // Créer le nouvel utilisateur administrateur système
    const admin = await prisma.user.create({
      data: {
        email: 'kablan28@gmail.com',
        password: hashedPassword,
        firstName: 'Administrateur',
        lastName: 'Système',
        role: 'SYSTEM_ADMIN',
        isSystemAdmin: true,
        isValidMember: true,
        emailVerified: new Date(),
        memberStatus: 'ACTIVE',
        joinDate: new Date(),
      }
    });
    
    console.log('✅ Administrateur système créé avec succès !');
    console.log('- ID:', admin.id);
    console.log('- Email:', admin.email);
    console.log('- Nom:', admin.firstName, admin.lastName);
    console.log('- Rôle:', admin.role);
    console.log('- isSystemAdmin:', admin.isSystemAdmin);
    console.log('- isValidMember:', admin.isValidMember);
    console.log('');
    console.log('🔑 Identifiants de connexion:');
    console.log('- Email: kablan28@gmail.com');
    console.log('- Mot de passe: Mayline$2016%');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
