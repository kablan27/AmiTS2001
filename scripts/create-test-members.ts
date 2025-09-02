
import { PrismaClient, UserRole, MemberStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createTestMembers() {
  try {
    // Vérifier s'il y a déjà des membres (en excluant les admins système)
    const existingMembers = await prisma.user.count({
      where: { isSystemAdmin: false }
    });

    if (existingMembers > 0) {
      console.log(`Il y a déjà ${existingMembers} membres dans la base de données.`);
      return;
    }

    // Créer quelques membres de test
    const testMembers = [
      {
        firstName: 'Jean',
        lastName: 'Kouakou',
        email: 'jean.kouakou@example.com',
        phone: '+225 01 02 03 04 05',
        address: '123 Rue de la Paix',
        city: 'Abidjan',
        graduationYear: '2001',
        profession: 'Ingénieur Informatique',
        company: 'Tech Solutions',
        role: UserRole.MEMBER,
        memberStatus: MemberStatus.ACTIVE,
      },
      {
        firstName: 'Marie',
        lastName: 'Koné',
        email: 'marie.kone@example.com',
        phone: '+225 02 03 04 05 06',
        address: '456 Avenue des Palmiers',
        city: 'Bouaké',
        graduationYear: '2001',
        profession: 'Ingénieur Civil',
        company: 'Build & Co',
        role: UserRole.MEMBER,
        memberStatus: MemberStatus.ACTIVE,
      },
      {
        firstName: 'Amadou',
        lastName: 'Traoré',
        email: 'amadou.traore@example.com',
        phone: '+225 03 04 05 06 07',
        address: '789 Boulevard Houphouët-Boigny',
        city: 'Yamoussoukro',
        graduationYear: '2001',
        profession: 'Ingénieur Électrique',
        company: 'Power Systems',
        role: UserRole.MEMBER,
        memberStatus: MemberStatus.ADHERENT,
      },
      {
        firstName: 'Fatoumata',
        lastName: 'Diallo',
        email: 'fatoumata.diallo@example.com',
        phone: '+225 04 05 06 07 08',
        address: '321 Rue du Commerce',
        city: 'San-Pédro',
        graduationYear: '2001',
        profession: 'Ingénieur Agroindustriel',
        company: 'AgroTech CI',
        role: UserRole.TREASURER,
        memberStatus: MemberStatus.ACTIVE,
      },
      {
        firstName: 'Brahima',
        lastName: 'Ouattara',
        email: 'brahima.ouattara@example.com',
        phone: '+225 05 06 07 08 09',
        address: '654 Avenue de l\'Indépendance',
        city: 'Korhogo',
        graduationYear: '2001',
        profession: 'Ingénieur Mécanique',
        company: 'Meca Solutions',
        role: UserRole.MEMBER,
        memberStatus: MemberStatus.ACTIVE,
      },
    ];

    const hashedPassword = await bcrypt.hash('password123', 12);

    for (let i = 0; i < testMembers.length; i++) {
      const memberData = testMembers[i];
      const memberNumber = `AMITS-${(i + 1).toString().padStart(4, '0')}`;

      const member = await prisma.user.create({
        data: {
          ...memberData,
          password: hashedPassword,
          memberNumber,
          isValidMember: memberData.memberStatus === MemberStatus.ACTIVE || memberData.role !== UserRole.MEMBER,
          isSystemAdmin: false,
          country: 'Côte d\'Ivoire',
          joinDate: new Date('2023-01-01'),
        },
      });

      console.log(`Membre créé: ${member.firstName} ${member.lastName} (${member.email})`);
    }

    console.log(`\n✅ ${testMembers.length} membres de test créés avec succès !`);
    console.log('Mot de passe pour tous les comptes de test: password123');
    
  } catch (error) {
    console.error('Erreur lors de la création des membres de test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestMembers();
