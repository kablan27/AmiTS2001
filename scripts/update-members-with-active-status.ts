
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config()

const prisma = new PrismaClient()

async function updateMembersWithActiveStatus() {
  console.log('🚀 Mise à jour des membres avec les nouveaux champs de statut actif...')

  try {
    // Mettre à jour tous les utilisateurs non system admin
    const result = await prisma.user.updateMany({
      where: {
        isSystemAdmin: false
      },
      data: {
        // Définir la fin de période probatoire pour les membres existants
        probationEndDate: new Date(), // Considérer que les membres existants ont fini leur probation
        lastActiveStatusCheck: new Date(),
        // Les autres champs garderont leurs valeurs par défaut
      }
    })

    console.log(`✅ ${result.count} membres mis à jour avec les nouveaux champs`)

    // Compter les membres par statut
    const activeMembers = await prisma.user.count({
      where: {
        isSystemAdmin: false,
        isActiveMember: true
      }
    })

    const nonActiveMembers = await prisma.user.count({
      where: {
        isSystemAdmin: false,
        isActiveMember: false
      }
    })

    console.log(`📊 Statut actuel:`)
    console.log(`   • Membres actifs: ${activeMembers}`)
    console.log(`   • Membres adhérents: ${nonActiveMembers}`)
    console.log(`   • Total: ${activeMembers + nonActiveMembers}`)

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateMembersWithActiveStatus()
