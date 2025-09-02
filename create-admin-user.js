
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔧 Création de l\'utilisateur administrateur système...');
    
    // Vérifier s'il existe déjà
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@amits2001.org' }
    });
    
    if (existingAdmin) {
      console.log('⚠️ L\'utilisateur admin existe déjà. Mise à jour...');
      
      // Mettre à jour pour s'assurer qu'il a les bonnes permissions
      const updatedAdmin = await prisma.user.update({
        where: { email: 'admin@amits2001.org' },
        data: {
          isSystemAdmin: true,
          isValidMember: true,
          role: 'ADMIN'
        }
      });
      
      console.log('✅ Administrateur mis à jour:', updatedAdmin.email);
      return;
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash('Admin@2024', 12);
    
    // Créer l'utilisateur admin
    const admin = await prisma.user.create({
      data: {
        email: 'admin@amits2001.org',
        firstName: 'Administrateur',
        lastName: 'Système',
        password: hashedPassword,
        role: 'ADMIN',
        isSystemAdmin: true,
        isValidMember: true,
        memberStatus: 'ACTIVE',
        memberNumber: 'ADMIN001',
        graduationYear: '2024',
        joinDate: new Date(),
        address: 'Bureau AmiTS 2001 - INPHB',
        city: 'Yamoussoukro',
        profession: 'Administration Système',
        company: 'AmiTS 2001 - INPHB',
        phone: '+225 0000 0000'
      }
    });
    
    console.log('✅ Administrateur créé avec succès !');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Mot de passe: Admin@2024');
    console.log('🛡️ isSystemAdmin:', admin.isSystemAdmin);
    
  } catch (error) {
    console.error('❌ Erreur lors de la création:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
