
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config({ path: '../.env' });

const prisma = new PrismaClient();

const sampleMembers = [
  {
    firstName: 'Jean-Marie',
    lastName: 'KOUASSI',
    email: 'jm.kouassi@example.com',
    phone: '+225 01 23 45 67 89',
    role: 'PRESIDENT',
    memberStatus: 'ACTIVE',
    graduationYear: '2001',
    profession: 'Ingénieur Informatique',
    company: 'Orange Côte d\'Ivoire',
    address: '123 Rue des Palmiers, Cocody',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Marie-Claire',
    lastName: 'DIABATE',
    email: 'mc.diabate@example.com',
    phone: '+225 05 67 89 01 23',
    role: 'TREASURER',
    memberStatus: 'ACTIVE',
    graduationYear: '2001',
    profession: 'Analyste Financière',
    company: 'SGBCI',
    address: '456 Boulevard Lagunaire, Marcory',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Amadou',
    lastName: 'TRAORE',
    email: 'a.traore@example.com',
    phone: '+225 07 12 34 56 78',
    role: 'SECRETARY_GENERAL',
    memberStatus: 'ACTIVE',
    graduationYear: '2001',
    profession: 'Chef de Projet IT',
    company: 'MTN Côte d\'Ivoire',
    address: '789 Rue de la Paix, Plateau',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Fatou',
    lastName: 'CAMARA',
    email: 'f.camara@example.com',
    phone: '+225 09 87 65 43 21',
    role: 'AUDITOR',
    memberStatus: 'ACTIVE',
    graduationYear: '2001',
    profession: 'Commissaire Interne',
    company: 'Société Générale CI',
    address: '321 Avenue de la République, Treichville',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Koffi',
    lastName: 'YAO',
    email: 'k.yao@example.com',
    phone: '+225 01 11 22 33 44',
    role: 'MEMBER',
    memberStatus: 'ADHERENT',
    graduationYear: '2001',
    profession: 'Développeur Web',
    company: 'Freelance',
    address: '654 Rue du Commerce, Adjamé',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Awa',
    lastName: 'KONE',
    email: 'a.kone@example.com',
    phone: '+225 05 55 44 33 22',
    role: 'MEMBER',
    memberStatus: 'ADHERENT',
    graduationYear: '2001',
    profession: 'Ingénieure Réseau',
    company: 'CI-Telecom',
    address: '987 Boulevard Principal, Yopougon',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Mamadou',
    lastName: 'SANGARE',
    email: 'm.sangare@example.com',
    phone: '+225 07 77 88 99 00',
    role: 'MEMBER',
    memberStatus: 'ADHERENT',
    graduationYear: '2001',
    profession: 'Technicien Supérieur',
    company: 'SOTRA',
    address: '147 Rue de l\'Indépendance, Port-Bouët',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Aïcha',
    lastName: 'BARRY',
    email: 'a.barry@example.com',
    phone: '+225 02 34 56 78 90',
    role: 'MEMBER',
    memberStatus: 'ADHERENT',
    graduationYear: '2001',
    profession: 'Gestionnaire de Projets',
    company: 'World Bank Group',
    address: '258 Avenue des Nations, Cocody',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Seydou',
    lastName: 'OUATTARA',
    email: 's.ouattara@example.com',
    phone: '+225 06 98 76 54 32',
    role: 'MEMBER',
    memberStatus: 'HONORARY',
    graduationYear: '2001',
    profession: 'Directeur Technique',
    company: 'Retraité - Ex CIE',
    address: '369 Rue de la Liberté, Koumassi',
    city: 'Abidjan',
    password: 'Password2024!',
  },
  {
    firstName: 'Salimata',
    lastName: 'DOUMBIA',
    email: 's.doumbia@example.com',
    phone: '+225 08 11 22 33 44',
    role: 'MEMBER',
    memberStatus: 'ADHERENT',
    graduationYear: '2001',
    profession: 'Analyste Système',
    company: 'Versus Bank',
    address: '741 Boulevard de Marseille, Marcory',
    city: 'Abidjan',
    password: 'Password2024!',
  },
];

async function seedMembers() {
  console.log('🌱 Début du peuplement des membres...');

  for (let i = 0; i < sampleMembers.length; i++) {
    const member = sampleMembers[i];
    
    try {
      // Vérifier si l'email existe déjà
      const existingUser = await prisma.user.findUnique({
        where: { email: member.email }
      });

      if (existingUser) {
        console.log(`⚠️  Membre ${member.email} existe déjà, ignoré.`);
        continue;
      }

      // Hacher le mot de passe
      const hashedPassword = await bcrypt.hash(member.password, 12);

      // Générer un numéro de membre
      const memberCount = await prisma.user.count({
        where: { isSystemAdmin: false }
      });
      const memberNumber = `AMITS-${(memberCount + 1).toString().padStart(4, '0')}`;

      // Créer le membre
      const newMember = await prisma.user.create({
        data: {
          firstName: member.firstName,
          lastName: member.lastName,
          email: member.email,
          password: hashedPassword,
          phone: member.phone,
          address: member.address,
          city: member.city,
          graduationYear: member.graduationYear,
          profession: member.profession,
          company: member.company,
          role: member.role as any,
          memberStatus: member.memberStatus as any,
          memberNumber,
          isValidMember: member.memberStatus === 'ACTIVE' || member.role !== 'MEMBER',
          isSystemAdmin: false,
          country: 'Côte d\'Ivoire',
        }
      });

      console.log(`✅ Membre créé: ${newMember.firstName} ${newMember.lastName} (${newMember.memberNumber})`);
    } catch (error) {
      console.error(`❌ Erreur lors de la création de ${member.firstName} ${member.lastName}:`, error);
    }
  }

  console.log('🎉 Peuplement des membres terminé !');
}

seedMembers()
  .catch((error) => {
    console.error('❌ Erreur lors du peuplement:', error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
