
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function checkAdmin() {
  const prisma = new PrismaClient();
  
  try {
    // Chercher l'utilisateur admin
    const admin = await prisma.user.findUnique({
      where: { email: 'kablan28@gmail.com' }
    });
    
    if (!admin) {
      console.log('❌ Utilisateur administrateur système non trouvé');
      return;
    }
    
    console.log('✅ Utilisateur administrateur système trouvé:');
    console.log('- ID:', admin.id);
    console.log('- Email:', admin.email);
    console.log('- Nom:', admin.firstName, admin.lastName);
    console.log('- Rôle:', admin.role);
    console.log('- isSystemAdmin:', admin.isSystemAdmin);
    console.log('- isValidMember:', admin.isValidMember);
    console.log('- Créé le:', admin.createdAt);
    console.log('- Dernière connexion:', admin.lastLogin);
    
    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare('Mayline$2016%', admin.password);
    console.log('- Mot de passe valide:', isPasswordValid ? '✅' : '❌');
    
    if (!isPasswordValid) {
      console.log('\n🔧 Réinitialisation du mot de passe...');
      const hashedPassword = await bcrypt.hash('Mayline$2016%', 10);
      
      await prisma.user.update({
        where: { id: admin.id },
        data: { 
          password: hashedPassword,
          isSystemAdmin: true,
          isValidMember: true 
        }
      });
      
      console.log('✅ Mot de passe réinitialisé avec succès');
    }
    
  } catch (error) {
    console.error('Erreur lors de la vérification:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdmin();
