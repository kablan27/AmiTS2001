
import { PrismaClient, UserRole } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function clearMembersExceptKanga() {
  console.log('🧹 Starting database cleanup...');
  
  try {
    // D'abord, identifier l'utilisateur "kanga kangatchi"
    const kangaUser = await prisma.user.findFirst({
      where: {
        OR: [
          {
            AND: [
              { firstName: { contains: 'kanga', mode: 'insensitive' } },
              { lastName: { contains: 'kangatchi', mode: 'insensitive' } }
            ]
          },
          {
            AND: [
              { firstName: { contains: 'kangatchi', mode: 'insensitive' } },
              { lastName: { contains: 'kanga', mode: 'insensitive' } }
            ]
          },
          { email: { contains: 'kanga', mode: 'insensitive' } }
        ]
      }
    });

    if (kangaUser) {
      console.log(`✅ Utilisateur trouvé: ${kangaUser.firstName} ${kangaUser.lastName} (${kangaUser.email})`);
      console.log(`   ID: ${kangaUser.id}`);
    } else {
      console.log('❌ Aucun utilisateur "kanga kangatchi" trouvé dans la base de données');
      
      // Lister tous les utilisateurs pour aider
      const allUsers = await prisma.user.findMany({
        select: { id: true, firstName: true, lastName: true, email: true, role: true }
      });
      
      console.log('📋 Utilisateurs actuels dans la base:');
      allUsers.forEach(user => {
        console.log(`   - ${user.firstName} ${user.lastName} (${user.email}) - Role: ${user.role}`);
      });
      
      return;
    }

    // Compter tous les utilisateurs avant suppression
    const totalUsersBefore = await prisma.user.count();
    console.log(`📊 Nombre total d'utilisateurs avant nettoyage: ${totalUsersBefore}`);

    // Compter les utilisateurs qui seront supprimés (tous sauf kanga et les SYSTEM_ADMIN)
    const usersToDelete = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: kangaUser.id } },
          { role: { not: UserRole.SYSTEM_ADMIN } }
        ]
      },
      select: { id: true, firstName: true, lastName: true, email: true, role: true }
    });

    console.log(`🗑️  ${usersToDelete.length} utilisateurs seront supprimés:`);
    usersToDelete.forEach(user => {
      console.log(`   - ${user.firstName} ${user.lastName} (${user.email}) - Role: ${user.role}`);
    });

    if (usersToDelete.length === 0) {
      console.log('✅ Aucun utilisateur à supprimer.');
      return;
    }

    // Confirmation
    console.log('\n⚠️  ATTENTION: Cette opération va supprimer définitivement ces utilisateurs et toutes leurs données associées!');
    
    // Supprimer les données liées en cascade
    console.log('🔄 Suppression des données utilisateurs...');
    
    // Les suppressions se feront en cascade grâce aux contraintes de la DB
    // mais on peut être explicite pour certaines relations
    
    const userIds = usersToDelete.map(u => u.id);
    
    // Supprimer les participations
    await prisma.memberParticipation.deleteMany({
      where: { memberId: { in: userIds } }
    });
    
    // Supprimer les aides reçues
    await prisma.aid.deleteMany({
      where: { 
        OR: [
          { recipientId: { in: userIds } },
          { approverId: { in: userIds } }
        ]
      }
    });
    
    // Supprimer les événements organisés (les événements n'ont plus de lien direct avec organizerId)
    // await prisma.event.deleteMany({
    //   where: { organizerId: { in: userIds } }
    // });
    
    // Supprimer les documents uploadés
    await prisma.document.deleteMany({
      where: { uploadedById: { in: userIds } }
    });
    
    // Supprimer les transactions et reçus (cascade automatique pour les reçus)
    await prisma.transaction.deleteMany({
      where: { userId: { in: userIds } }
    });
    
    // Supprimer les sessions et accounts (cascade automatique)
    await prisma.session.deleteMany({
      where: { userId: { in: userIds } }
    });
    
    await prisma.account.deleteMany({
      where: { userId: { in: userIds } }
    });
    
    // Finalement, supprimer les utilisateurs
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        AND: [
          { id: { not: kangaUser.id } },
          { role: { not: UserRole.SYSTEM_ADMIN } }
        ]
      }
    });

    console.log(`✅ ${deletedUsers.count} utilisateurs supprimés avec succès`);

    // Vérification finale
    const totalUsersAfter = await prisma.user.count();
    const remainingUsers = await prisma.user.findMany({
      select: { id: true, firstName: true, lastName: true, email: true, role: true }
    });

    console.log(`📊 Nombre total d'utilisateurs après nettoyage: ${totalUsersAfter}`);
    console.log('👥 Utilisateurs restants:');
    remainingUsers.forEach(user => {
      console.log(`   - ${user.firstName} ${user.lastName} (${user.email}) - Role: ${user.role}`);
    });

    console.log('\n🎉 Nettoyage de la base de données terminé avec succès!');
    
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
    throw error;
  }
}

// Exécution du script
clearMembersExceptKanga()
  .catch((e) => {
    console.error('❌ Erreur fatale:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
