
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

const prisma = new PrismaClient()

async function verifyKablan28() {
  try {
    console.log('🔍 Vérification de l\'utilisateur kablan28...')
    
    const user = await prisma.user.findUnique({
      where: { email: 'kablan28@gmail.com' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isSystemAdmin: true,
        isValidMember: true,
        isActiveMember: true,
        memberNumber: true,
        createdAt: true,
        updatedAt: true
      }
    })
    
    if (!user) {
      console.log('❌ L\'utilisateur kablan28@gmail.com n\'existe pas')
      return
    }
    
    console.log('✅ Utilisateur trouvé:')
    console.log('📧 Email:', user.email)
    console.log('👤 Nom:', user.firstName, user.lastName)
    console.log('🎭 Rôle:', user.role)
    console.log('🔑 Admin Système:', user.isSystemAdmin ? 'OUI' : 'NON')
    console.log('✅ Membre Valide:', user.isValidMember ? 'OUI' : 'NON')
    console.log('🟢 Membre Actif:', user.isActiveMember ? 'OUI' : 'NON')
    console.log('🔢 Numéro Membre:', user.memberNumber)
    console.log('📅 Créé le:', user.createdAt)
    console.log('🔄 Modifié le:', user.updatedAt)
    
    // Vérifier si le mot de passe est correct
    const testLogin = await prisma.user.findUnique({
      where: { email: 'kablan28@gmail.com' },
      select: {
        password: true
      }
    })
    
    if (testLogin) {
      const isPasswordCorrect = await bcrypt.compare('Mayline$2016%', testLogin.password)
      console.log('🔐 Mot de passe correct:', isPasswordCorrect ? 'OUI' : 'NON')
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

verifyKablan28()
  .then(() => {
    console.log('🎉 Vérification terminée!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error)
    process.exit(1)
  })
