

require('dotenv').config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyFredAdmin() {
  console.log('🔍 Vérification de l\'utilisateur Fred Kablan...');

  // Chercher Fred Kablan
  const fredAdmin = await prisma.user.findFirst({
    where: { 
      email: 'kablan28@gmail.com'
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      isSystemAdmin: true,
      isValidMember: true,
      memberStatus: true,
      profession: true,
      company: true,
      emailVerified: true,
      createdAt: true
    }
  });

  if (!fredAdmin) {
    console.log('❌ L\'utilisateur Fred Kablan n\'a pas été trouvé.');
    return;
  }

  console.log('✅ Utilisateur Fred Kablan trouvé !');
  console.log('📋 Détails de l\'utilisateur :');
  console.log(`   - ID: ${fredAdmin.id}`);
  console.log(`   - Email: ${fredAdmin.email}`);
  console.log(`   - Nom: ${fredAdmin.firstName} ${fredAdmin.lastName}`);
  console.log(`   - Téléphone: ${fredAdmin.phone}`);
  console.log(`   - Rôle: ${fredAdmin.role}`);
  console.log(`   - Admin Système: ${fredAdmin.isSystemAdmin ? 'Oui' : 'Non'}`);
  console.log(`   - Membre Valide: ${fredAdmin.isValidMember ? 'Oui' : 'Non'}`);
  console.log(`   - Statut Membre: ${fredAdmin.memberStatus || 'N/A'}`);
  console.log(`   - Profession: ${fredAdmin.profession}`);
  console.log(`   - Entreprise: ${fredAdmin.company}`);
  console.log(`   - Email Vérifié: ${fredAdmin.emailVerified ? 'Oui' : 'Non'}`);
  console.log(`   - Créé le: ${fredAdmin.createdAt}`);
  
  console.log('');
  console.log('🔐 Permissions système :');
  console.log('   - Accès complet à l\'administration système');
  console.log('   - N\'apparaît pas dans la liste des membres AMITS');
  console.log('   - Peut gérer tous les utilisateurs et paramètres');
  
  // Vérifier le nombre total d'admins système
  const totalSystemAdmins = await prisma.user.count({
    where: {
      isSystemAdmin: true,
      role: 'SYSTEM_ADMIN'
    }
  });
  
  console.log('');
  console.log(`📊 Nombre total d'administrateurs système: ${totalSystemAdmins}`);
}

verifyFredAdmin()
  .catch((e) => {
    console.error('❌ Erreur lors de la vérification:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

