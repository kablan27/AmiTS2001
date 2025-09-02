import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

const prisma = new PrismaClient()

async function createKablan28Admin() {
  try {
    console.log('🔄 Création de l\'utilisateur administrateur kablan28...')
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: 'kablan28@gmail.com' }
    })
    
    if (existingUser) {
      console.log('⚠️  L\'utilisateur kablan28@gmail.com existe déjà')
      console.log('🔄 Mise à jour des permissions...')
      
      const updatedUser = await prisma.user.update({
        where: { email: 'kablan28@gmail.com' },
        data: {
          isSystemAdmin: true,
          role: 'ADMIN'
        }
      })
      
      console.log('✅ Utilisateur mis à jour:', {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        role: updatedUser.role,
        isSystemAdmin: updatedUser.isSystemAdmin
      })
      return
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash('Mayline$2016%', 12)

    // Créer l'utilisateur administrateur système
    const admin = await prisma.user.create({
      data: {
        email: 'kablan28@gmail.com',
        password: hashedPassword,
        firstName: 'Kablan28',
        lastName: 'Système',
        role: 'ADMIN',
        isSystemAdmin: true,
        isValidMember: true,
        isActiveMember: true,
        memberNumber: 'ADMIN-KABLAN28',
        graduationYear: '2001',
        country: 'Côte d\'Ivoire',
        joinDate: new Date(),
        emailVerified: new Date()
      }
    })

    console.log('✅ Administrateur système kablan28 créé avec succès!')
    console.log('📋 Informations de connexion:')
    console.log('   Email: kablan28@gmail.com')
    console.log('   Mot de passe: Mayline$2016%')
    console.log('   Rôle: Administrateur Système')
    console.log('   ID:', admin.id)
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Exécuter le script
createKablan28Admin()
  .then(() => {
    console.log('🎉 Script terminé avec succès!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error)
    process.exit(1)
  })