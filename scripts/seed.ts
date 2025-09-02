
import { PrismaClient, UserRole, MemberStatus, TransactionType, TransactionStatus, EventType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Hash password function
  const hashPassword = async (password: string) => {
    return await bcrypt.hash(password, 12);
  };

  // System settings
  const systemSettings = [
    { key: 'adhesion_cotisation_amount', value: '10000', description: 'Montant cotisation adhésion (FCFA)' },
    { key: 'quarterly_cotisation_amount', value: '5000', description: 'Montant cotisation trimestrielle (FCFA)' },
    { key: 'association_name', value: 'AmiTS 2001 - INPHB INP-HB', description: 'Nom de l\'association' },
    { key: 'current_fiscal_year', value: '2025', description: 'Année fiscale courante' },
    { key: 'wedding_aid_amount', value: '50000', description: 'Aide mariage (FCFA)' },
    { key: 'death_aid_amount', value: '100000', description: 'Aide décès (FCFA)' },
    { key: 'association_address', value: 'Yamoussoukro, Côte d\'Ivoire', description: 'Adresse de l\'association' },
  ];

  console.log('📋 Creating system settings...');
  for (const setting of systemSettings) {
    await prisma.systemSettings.upsert({
      where: { key: setting.key },
      update: { value: setting.value, description: setting.description },
      create: setting,
    });
  }

  // Test users with different roles
  const users = [
    {
      email: 'john@doe.com',
      password: 'johndoe123',
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.ADMIN,
      memberStatus: MemberStatus.FOUNDER,
      phone: '+225 01 02 03 04 05',
      profession: 'Administrateur Système',
      company: 'AmiTS 2001 - INPHB',
      isValidMember: true,
    },
    {
      email: 'president@amits2001.org',
      password: 'president123',
      firstName: 'Kouassi',
      lastName: 'Yao',
      role: UserRole.PRESIDENT,
      memberStatus: MemberStatus.ACTIVE,
      phone: '+225 05 06 07 08 09',
      profession: 'Ingénieur',
      company: 'Tech Solutions CI',
      city: 'Abidjan',
      isValidMember: true,
    },
    {
      email: 'tresorier@amits2001.org',
      password: 'tresorier123',
      firstName: 'Marie',
      lastName: 'Kone',
      role: UserRole.TREASURER,
      memberStatus: MemberStatus.ACTIVE,
      phone: '+225 07 08 09 10 11',
      profession: 'Comptable',
      company: 'Cabinet Expertise',
      city: 'Yamoussoukro',
      isValidMember: true,
    },
    {
      email: 'secretaire@amits2001.org',
      password: 'secretaire123',
      firstName: 'Adjoua',
      lastName: 'Brou',
      role: UserRole.SECRETARY_GENERAL,
      memberStatus: MemberStatus.ACTIVE,
      phone: '+225 08 09 10 11 12',
      profession: 'Assistante de Direction',
      company: 'SOGB',
      city: 'Bouaké',
      isValidMember: true,
    },
    {
      email: 'commissaire@amits2001.org',
      password: 'commissaire123',
      firstName: 'Albert',
      lastName: 'Assi',
      role: UserRole.AUDITOR,
      memberStatus: MemberStatus.ACTIVE,
      phone: '+225 09 10 11 12 13',
      profession: 'Commissaire',
      company: 'Cabinet Audit CI',
      city: 'San Pedro',
      isValidMember: true,
    },
    {
      email: 'membre1@amits2001.org',
      password: 'membre123',
      firstName: 'Fabrice',
      lastName: 'Traore',
      role: UserRole.MEMBER,
      memberStatus: MemberStatus.ACTIVE,
      phone: '+225 10 11 12 13 14',
      profession: 'Technicien Réseau',
      company: 'Orange CI',
      city: 'Abidjan',
      isValidMember: true,
    },
    {
      email: 'membre2@amits2001.org',
      password: 'membre123',
      firstName: 'Awa',
      lastName: 'Coulibaly',
      role: UserRole.MEMBER,
      memberStatus: MemberStatus.ADHERENT,
      phone: '+225 11 12 13 14 15',
      profession: 'Développeuse',
      company: 'Freelance',
      city: 'Abidjan',
      isValidMember: true,
    },
  ];

  console.log('👥 Creating test users...');
  const createdUsers: any[] = [];
  
  for (const userData of users) {
    const hashedPassword = await hashPassword(userData.password);
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        ...userData,
        password: hashedPassword,
      },
      create: {
        ...userData,
        password: hashedPassword,
      },
    });
    createdUsers.push(user);
  }

  // Sample transactions for treasury module
  console.log('💰 Creating sample transactions...');
  const currentYear = new Date().getFullYear().toString();
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

  // Create transactions for each user
  for (const user of createdUsers) {
    // Adhesion cotisation
    const adhesionTransaction = await prisma.transaction.create({
      data: {
        type: TransactionType.ADHESION_COTISATION,
        status: TransactionStatus.COMPLETED,
        amount: 10000,
        description: 'Cotisation d\'adhésion 2025',
        fiscalYear: currentYear,
        userId: user.id,
        transactionDate: new Date('2025-01-15'),
        paidDate: new Date('2025-01-15'),
      },
    });

    // Generate receipt for adhesion
    await prisma.receipt.create({
      data: {
        transactionId: adhesionTransaction.id,
        receiptNumber: `REC-${currentYear}-${adhesionTransaction.id.slice(-6).toUpperCase()}`,
      },
    });

    // Quarterly cotisations for active members
    if (user.memberStatus === MemberStatus.ACTIVE) {
      for (let q = 0; q < 2; q++) {
        const quarterTransaction = await prisma.transaction.create({
          data: {
            type: TransactionType.QUARTERLY_COTISATION,
            status: TransactionStatus.COMPLETED,
            amount: 5000,
            description: `Cotisation trimestrielle ${quarters[q]} ${currentYear}`,
            fiscalYear: currentYear,
            quarter: quarters[q],
            userId: user.id,
            transactionDate: new Date(`2025-0${(q+1)*3}-01`),
            paidDate: new Date(`2025-0${(q+1)*3}-01`),
          },
        });

        // Generate receipt for quarterly cotisation
        await prisma.receipt.create({
          data: {
            transactionId: quarterTransaction.id,
            receiptNumber: `REC-${currentYear}-${quarterTransaction.id.slice(-6).toUpperCase()}`,
          },
        });
      }
    }

    // Some donations
    if (Math.random() > 0.5) {
      const donation = await prisma.transaction.create({
        data: {
          type: TransactionType.DONATION,
          status: TransactionStatus.COMPLETED,
          amount: Math.floor(Math.random() * 50000) + 10000, // Random between 10k-60k
          description: 'Don volontaire pour activités de l\'association',
          fiscalYear: currentYear,
          userId: user.id,
          transactionDate: new Date(`2025-06-15`),
          paidDate: new Date(`2025-06-15`),
        },
      });

      // Generate receipt for donation
      await prisma.receipt.create({
        data: {
          transactionId: donation.id,
          receiptNumber: `REC-${currentYear}-${donation.id.slice(-6).toUpperCase()}`,
        },
      });
    }
  }

  // Sample expenses by treasurer/admin
  console.log('💸 Creating sample expenses...');
  const treasurer = createdUsers.find(u => u.role === UserRole.TREASURER);
  const admin = createdUsers.find(u => u.role === UserRole.ADMIN);
  
  const expenses = [
    {
      type: TransactionType.EXPENSE,
      amount: 150000,
      description: 'Frais organisation Assemblée Générale 2025',
      userId: admin?.id || treasurer?.id,
    },
    {
      type: TransactionType.EXPENSE,
      amount: 75000,
      description: 'Achat fournitures de bureau',
      userId: treasurer?.id || admin?.id,
    },
    {
      type: TransactionType.EXPENSE,
      amount: 200000,
      description: 'Frais événement sportif annuel',
      userId: admin?.id || treasurer?.id,
    },
  ];

  for (const expenseData of expenses) {
    if (expenseData.userId) {
      await prisma.transaction.create({
        data: {
          ...expenseData,
          status: TransactionStatus.COMPLETED,
          fiscalYear: currentYear,
          transactionDate: new Date('2025-07-01'),
          paidDate: new Date('2025-07-01'),
        },
      });
    }
  }

  // Sample events
  console.log('📅 Creating sample events...');
  const president = createdUsers.find(u => u.role === UserRole.PRESIDENT);
  
  if (president) {
    const events = [
      {
        title: 'Assemblée Générale 2025',
        description: 'Assemblée Générale Ordinaire de l\'AmiTS 2001 - INPHB pour l\'année 2025',
        type: EventType.MEETING,
        date: new Date('2025-12-15T10:00:00'),
        endDate: new Date('2025-12-15T16:00:00'),
        location: 'INP-HB Yamoussoukro',
        address: 'Boulevard Lagunaire, Yamoussoukro',
        organizer: 'Bureau Exécutif',
        organizerContact: 'president@amits2001.ci',
        createdBy: president.firstName + ' ' + president.lastName,
        registrationRequired: true,
        registrationDeadline: new Date('2025-12-10'),
        price: 0,
      },
      {
        title: 'Tournoi de Football AMITS',
        description: 'Tournoi sportif annuel entre membres',
        type: EventType.SPORT,
        date: new Date('2025-08-20T08:00:00'),
        endDate: new Date('2025-08-20T18:00:00'),
        location: 'Stade Municipal Yamoussoukro',
        address: 'Avenue Houphouët-Boigny, Yamoussoukro',
        organizer: 'Commission Sport',
        organizerContact: 'sport@amits2001.ci',
        createdBy: president.firstName + ' ' + president.lastName,
        registrationRequired: true,
        registrationDeadline: new Date('2025-08-15'),
        price: 5000,
        maxParticipants: 50,
      },
      {
        title: 'Fête de fin d\'année',
        description: 'Célébration de fin d\'année entre membres et familles',
        type: EventType.FESTIVE,
        date: new Date('2025-12-30T18:00:00'),
        endDate: new Date('2025-12-30T23:59:00'),
        location: 'Hôtel Président Yamoussoukro',
        address: 'Quartier Résidentiel, Yamoussoukro',
        organizer: 'Commission Communication',
        organizerContact: 'communication@amits2001.ci',
        createdBy: president.firstName + ' ' + president.lastName,
        registrationRequired: true,
        registrationDeadline: new Date('2025-12-25'),
        price: 15000,
        maxParticipants: 100,
      },
    ];

    for (const eventData of events) {
      await prisma.event.create({ data: eventData });
    }
  }

  // Sample aids
  console.log('🤝 Creating sample aids...');
  const members = createdUsers.filter(u => u.role === UserRole.MEMBER);
  if (members.length > 0 && president) {
    await prisma.aid.create({
      data: {
        type: 'Mariage',
        amount: 50000,
        description: 'Aide pour célébration de mariage',
        recipientId: members[0].id,
        approverId: president.id,
        isApproved: true,
        isPaid: true,
        approvedDate: new Date('2025-05-01'),
        paidDate: new Date('2025-05-15'),
      },
    });

    await prisma.aid.create({
      data: {
        type: 'Maladie',
        amount: 75000,
        description: 'Aide pour frais médicaux',
        recipientId: members[1]?.id || members[0].id,
        approverId: president.id,
        isApproved: true,
        isPaid: false,
        approvedDate: new Date('2025-07-10'),
      },
    });
  }

  console.log('✅ Database seeding completed successfully!');
  console.log(`📊 Created ${createdUsers.length} users`);
  console.log('🔐 Test Admin Account: john@doe.com / johndoe123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
