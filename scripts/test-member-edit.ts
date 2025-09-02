
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

const prisma = new PrismaClient()

async function testMemberEdit() {
  try {
    console.log('🔍 Test de modification des membres...')
    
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
    
    // 2. Sauvegarder les valeurs originales
    const originalData = {
      firstName: testMember.firstName,
      lastName: testMember.lastName,
      phone: testMember.phone,
      profession: testMember.profession
    }
    
    console.log('💾 Données originales sauvegardées')
    
    // 3. Tester une modification
    const testData = {
      firstName: testMember.firstName,
      lastName: testMember.lastName,
      email: testMember.email,
      phone: testMember.phone ? testMember.phone + ' (modifié)' : '0123456789',
      role: testMember.role,
      memberStatus: testMember.memberStatus,
      memberNumber: testMember.memberNumber,
      graduationYear: testMember.graduationYear,
      address: testMember.address,
      city: testMember.city,
      profession: testMember.profession ? testMember.profession + ' (test)' : 'Ingénieur Test',
      company: testMember.company,
      isValidMember: testMember.isValidMember,
      joinDate: testMember.joinDate?.toISOString().split('T')[0]
    }
    
    console.log('📝 Données de test préparées:', testData)
    
    // 4. Effectuer la modification
    const updatedMember = await prisma.user.update({
      where: { id: testMember.id },
      data: {
        phone: testData.phone,
        profession: testData.profession,
        updatedAt: new Date()
      }
    })
    
    console.log('✅ Modification effectuée avec succès:', {
      id: updatedMember.id,
      phone: updatedMember.phone,
      profession: updatedMember.profession,
      updatedAt: updatedMember.updatedAt
    })
    
    // 5. Vérifier que la modification a bien été prise en compte
    const verificationMember = await prisma.user.findUnique({
      where: { id: testMember.id }
    })
    
    if (verificationMember?.phone === testData.phone && 
        verificationMember?.profession === testData.profession) {
      console.log('✅ Vérification: Les modifications ont bien été sauvegardées')
    } else {
      console.log('❌ Vérification: Les modifications n\'ont pas été sauvegardées correctement')
      console.log('Attendu:', { phone: testData.phone, profession: testData.profession })
      console.log('Reçu:', { phone: verificationMember?.phone, profession: verificationMember?.profession })
    }
    
    // 6. Restaurer les données originales
    await prisma.user.update({
      where: { id: testMember.id },
      data: {
        phone: originalData.phone,
        profession: originalData.profession,
        updatedAt: new Date()
      }
    })
    
    console.log('🔄 Données originales restaurées')
    console.log('✅ Test de modification terminé avec succès!')
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testMemberEdit()
  .then(() => {
    console.log('🎉 Script de test terminé!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error)
    process.exit(1)
  })
