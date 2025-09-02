
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

const prisma = new PrismaClient()

async function testMemberAPI() {
  try {
    console.log('🔍 Test de l\'API de modification des membres...')
    
    // 1. Récupérer un membre existant
    const members = await prisma.user.findMany({
      where: {
        isSystemAdmin: false
      },
      take: 1
    })
    
    if (members.length === 0) {
      console.log('❌ Aucun membre trouvé pour le test')
      return
    }
    
    const testMember = members[0]
    console.log('👤 Membre sélectionné pour le test:', {
      id: testMember.id,
      firstName: testMember.firstName,
      lastName: testMember.lastName,
      email: testMember.email
    })
    
    // 2. Préparer les données de test (comme le ferait le frontend)
    const testData = {
      firstName: testMember.firstName + ' (Modifié)',
      lastName: testMember.lastName,
      email: testMember.email,
      phone: testMember.phone || '0123456789',
      role: testMember.role,
      memberStatus: testMember.memberStatus,
      memberNumber: testMember.memberNumber || '',
      graduationYear: testMember.graduationYear || '2001',
      address: testMember.address || 'Adresse de test',
      city: testMember.city || 'Abidjan',
      profession: 'Profession de test',
      company: testMember.company || 'Entreprise de test',
      isValidMember: testMember.isValidMember,
      joinDate: testMember.joinDate?.toISOString().split('T')[0] || ''
    }
    
    console.log('📝 Données à envoyer à l\'API:', testData)
    
    // 3. Tester l'API via fetch (simuler le frontend)
    try {
      const response = await fetch(`http://localhost:3000/api/members/${testMember.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData),
      })
      
      console.log('📨 Réponse de l\'API:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      })
      
      if (response.ok) {
        const updatedMember = await response.json()
        console.log('✅ Réponse API (succès):', {
          id: updatedMember.id,
          firstName: updatedMember.firstName,
          profession: updatedMember.profession,
          updatedAt: updatedMember.updatedAt
        })
        
        // 4. Vérifier en base de données
        const dbMember = await prisma.user.findUnique({
          where: { id: testMember.id }
        })
        
        if (dbMember?.firstName === testData.firstName) {
          console.log('✅ Vérification: Les modifications sont bien en base de données')
        } else {
          console.log('❌ Vérification: Les modifications ne sont pas en base de données')
          console.log('Attendu:', testData.firstName)
          console.log('Reçu:', dbMember?.firstName)
        }
      } else {
        const errorData = await response.json()
        console.error('❌ Erreur de l\'API:', errorData)
      }
      
    } catch (fetchError) {
      console.error('❌ Erreur lors de l\'appel API:', fetchError)
      console.log('💡 Cela peut être normal si le serveur de dev n\'est pas en cours d\'exécution')
    }
    
    // 5. Restaurer les données originales
    await prisma.user.update({
      where: { id: testMember.id },
      data: {
        firstName: testMember.firstName,
        profession: testMember.profession
      }
    })
    
    console.log('🔄 Données originales restaurées')
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testMemberAPI()
  .then(() => {
    console.log('🎉 Script de test API terminé!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error)
    process.exit(1)
  })
