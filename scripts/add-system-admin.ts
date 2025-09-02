
import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function addSystemAdmin() {
  console.log('🔧 Ajout de l\'administrateur système...');

  try {
    // Vérifier si l'admin système existe déjà
    const existingAdmin = await prisma.user.findFirst({
      where: { 
        role: UserRole.SYSTEM_ADMIN,
        isSystemAdmin: true
      },
    });

    if (existingAdmin) {
      console.log('✅ Un administrateur système existe déjà.');
      console.log(`📧 Email: ${existingAdmin.email}`);
      return;
    }

    // Créer le hash du mot de passe
    const hashedPassword = await bcrypt.hash('Admin2024!', 12);

    // Créer l'administrateur système
    const systemAdmin = await prisma.user.create({
      data: {
        email: 'admin@system.amits',
        password: hashedPassword,
        firstName: 'Administrateur',
        lastName: 'Système',
        phone: '+225 00 00 00 00',
        role: UserRole.SYSTEM_ADMIN,
        memberStatus: null, // Pas de statut membre pour un admin système
        memberNumber: null, // Pas de numéro de membre
        graduationYear: null, // Pas d'année de promotion
        isValidMember: false, // Ce n'est pas un membre AMITS
        isSystemAdmin: true, // Marquer comme admin système
        address: 'Système',
        city: 'Abidjan',
        country: 'Côte d\'Ivoire',
        profession: 'Administrateur Système',
        company: 'AMITS System',
        emailVerified: new Date(), // Marquer comme vérifié
      },
    });

    console.log('✅ Administrateur système créé avec succès !');
    console.log(`📧 Email: ${systemAdmin.email}`);
    console.log(`🔑 Mot de passe: Admin2024!`);
    console.log(`👤 Nom: ${systemAdmin.firstName} ${systemAdmin.lastName}`);
    console.log(`🆔 ID: ${systemAdmin.id}`);
    console.log('');
    console.log('⚠️  IMPORTANT: Changez ce mot de passe après la première connexion !');

  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin système:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter directement si appelé en tant que script
if (require.main === module) {
  addSystemAdmin()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

export { addSystemAdmin };
