

require('dotenv').config();
import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createFredAdmin() {
  console.log('🔧 Création de l\'administrateur système Fred Kablan...');

  // Vérifier si l'admin Fred existe déjà
  const existingAdmin = await prisma.user.findFirst({
    where: { 
      email: 'kablan28@gmail.com'
    },
  });

  if (existingAdmin) {
    console.log('✅ L\'utilisateur Fred Kablan existe déjà.');
    console.log(`📧 Email: ${existingAdmin.email}`);
    console.log(`👤 Nom: ${existingAdmin.firstName} ${existingAdmin.lastName}`);
    return;
  }

  // Créer le hash du mot de passe
  const hashedPassword = await bcrypt.hash('Mayline$2016%', 12);

  // Créer l'administrateur système Fred Kablan
  const fredAdmin = await prisma.user.create({
    data: {
      email: 'kablan28@gmail.com',
      password: hashedPassword,
      firstName: 'Fred',
      lastName: 'Kablan',
      phone: '+2250141060647',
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

  console.log('✅ Administrateur système Fred Kablan créé avec succès !');
  console.log(`📧 Email: ${fredAdmin.email}`);
  console.log(`🔑 Mot de passe: Mayline$2016%`);
  console.log(`👤 Nom: ${fredAdmin.firstName} ${fredAdmin.lastName}`);
  console.log(`📱 Téléphone: ${fredAdmin.phone}`);
  console.log(`🆔 ID: ${fredAdmin.id}`);
  console.log('');
  console.log('✨ Fred Kablan peut maintenant se connecter avec ses identifiants !');
}

createFredAdmin()
  .catch((e) => {
    console.error('❌ Erreur lors de la création de l\'admin système Fred:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

