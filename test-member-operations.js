
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function testMemberOperations() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔧 Test des opérations sur les membres...\n');
    
    // 1. Récupérer l'admin et quelques membres
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@amits2001.org' }
    });
    
    const members = await prisma.user.findMany({
      where: { isSystemAdmin: false },
      take: 2,
      select: { id: true, firstName: true, lastName: true, email: true, role: true }
    });
    
    console.log('👤 Admin trouvé:', admin ? 'OUI ✅' : 'NON ❌');
    console.log('👥 Membres disponibles:', members.length);
    console.log('Membres:', members.map(m => `${m.firstName} ${m.lastName} (${m.email})`));
    
    if (!admin || members.length === 0) {
      console.log('❌ Pas assez de données pour effectuer les tests');
      return;
    }
    
    // 2. Tester l'API de récupération des membres
    console.log('\n📋 Test API GET /api/members...');
    const fetchResponse = await fetch('http://localhost:3000/api/members');
    console.log('Status:', fetchResponse.status);
    
    // 3. Tester l'API de modification d'un membre
    const memberToUpdate = members[0];
    console.log(`\n✏️ Test API PUT /api/members/${memberToUpdate.id}...`);
    
    const updateData = {
      firstName: memberToUpdate.firstName,
      lastName: memberToUpdate.lastName,
      email: memberToUpdate.email,
      role: memberToUpdate.role,
      memberStatus: 'ACTIVE',
      isValidMember: true,
      phone: '+225 0000 0001',
      address: 'Test Address Updated',
      city: 'Yamoussoukro'
    };
    
    // Simuler une requête de mise à jour (nécessitera une authentification en production)
    const updateResponse = await fetch(`http://localhost:3000/api/members/${memberToUpdate.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token' // En test, l'auth sera gérée par la session
      },
      body: JSON.stringify(updateData)
    });
    
    console.log('Status de mise à jour:', updateResponse.status);
    
    // 4. Vérifier la structure de la page des membres
    console.log('\n🔍 Vérification de la page des membres...');
    const pageResponse = await fetch('http://localhost:3000/dashboard/members');
    console.log('Status page membres:', pageResponse.status);
    
    // 5. Résumé des permissions
    console.log('\n📊 Résumé des permissions:');
    console.log('- Admin système présent:', admin ? '✅' : '❌');
    console.log('- isSystemAdmin:', admin?.isSystemAdmin ? '✅' : '❌');
    console.log('- isValidMember:', admin?.isValidMember ? '✅' : '❌');
    console.log('- Role:', admin?.role);
    
    console.log('\n🎯 Les boutons Modifier/Supprimer devront s\'afficher si:');
    console.log('- L\'utilisateur est connecté ET isSystemAdmin = true');
    console.log('- Session valide avec session.user?.isSystemAdmin = true');
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMemberOperations();
