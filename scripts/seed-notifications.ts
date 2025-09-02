
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const prisma = new PrismaClient();

async function seedNotifications() {
  console.log('🔔 Seeding des notifications de test...');
  
  try {
    // Trouver l'admin système pour assigner les notifications
    const adminUser = await prisma.user.findFirst({
      where: {
        OR: [
          { isSystemAdmin: true },
          { role: 'SYSTEM_ADMIN' }
        ]
      }
    });

    if (!adminUser) {
      console.log('❌ Aucun administrateur système trouvé');
      return;
    }

    console.log(`✅ Administrateur trouvé: ${adminUser.firstName} ${adminUser.lastName}`);

    // Supprimer les notifications existantes pour éviter les doublons
    await prisma.notification.deleteMany();
    console.log('🗑️ Notifications existantes supprimées');

    // Créer des notifications de test
    const notifications = [
      {
        type: 'FINANCIAL',
        title: 'Nouvelle transaction enregistrée',
        message: 'Une cotisation de 50,000 FCFA a été enregistrée pour le membre Jean Kouamé.',
        isGlobal: false,
        recipientId: adminUser.id,
        metadata: {
          priority: 'MEDIUM',
          module: 'Treasury',
          actionUrl: '/dashboard/treasury',
          author: 'Marie Diabaté',
          read: false
        }
      },
      {
        type: 'EVENT',
        title: 'Assemblée Générale - Rappel',
        message: 'L\'Assemblée Générale Annuelle aura lieu le 15 décembre 2024 à 14h00. Votre présence est requise.',
        isGlobal: true,
        metadata: {
          priority: 'HIGH',
          module: 'Events',
          actionUrl: '/dashboard/events',
          author: 'Bureau Exécutif',
          read: false
        }
      },
      {
        type: 'DOCUMENT',
        title: 'Nouveau document disponible',
        message: 'Le budget prévisionnel 2025 a été publié dans la section Documents.',
        isGlobal: true,
        metadata: {
          priority: 'LOW',
          module: 'Documents',
          actionUrl: '/dashboard/documents',
          author: 'Admin Système',
          read: true,
          readAt: '2024-11-23T17:00:00Z'
        }
      },
      {
        type: 'AID',
        title: 'Demande d\'aide approuvée',
        message: 'Votre demande d\'aide pour les frais de formation a été approuvée. Montant accordé: 150,000 FCFA.',
        isGlobal: false,
        recipientId: adminUser.id,
        metadata: {
          priority: 'HIGH',
          module: 'Aids',
          actionUrl: '/dashboard/aids',
          author: 'Commission Solidarité',
          read: true,
          readAt: '2024-11-22T10:00:00Z'
        }
      },
      {
        type: 'MEMBERSHIP',
        title: 'Validation de membre en attente',
        message: 'Koffi Assoumou attend la validation de son adhésion. Action requise.',
        isGlobal: false,
        recipientRole: 'SYSTEM_ADMIN' as any,
        metadata: {
          priority: 'MEDIUM',
          module: 'Members',
          actionUrl: '/dashboard/members',
          author: 'System',
          read: false
        }
      },
      {
        type: 'REPORT',
        title: 'Rapport mensuel généré',
        message: 'Le rapport financier d\'octobre 2024 a été généré et est disponible.',
        isGlobal: false,
        recipientRole: 'TREASURER' as any,
        metadata: {
          priority: 'LOW',
          module: 'Reports',
          actionUrl: '/dashboard/reports',
          author: 'Marie Diabaté',
          read: true,
          readAt: '2024-11-20T18:00:00Z'
        }
      },
      {
        type: 'SYSTEM',
        title: 'Mise à jour du système',
        message: 'Le système sera mis à jour le 30 novembre 2024 de 02h00 à 04h00. Service indisponible.',
        isGlobal: true,
        metadata: {
          priority: 'HIGH',
          module: 'System',
          actionUrl: null,
          author: 'Admin Système',
          read: true,
          readAt: '2024-11-19T12:30:00Z'
        }
      }
    ];

    // Créer chaque notification avec des dates variées
    for (let i = 0; i < notifications.length; i++) {
      const notificationData = notifications[i];
      
      // Varier les dates de création pour avoir des notifications récentes et anciennes
      const daysAgo = i; // 0 à 6 jours
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);
      createdAt.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

      const notification = await prisma.notification.create({
        data: {
          ...notificationData,
          createdAt,
          updatedAt: createdAt
        }
      });

      console.log(`✅ Notification créée: ${notification.title} (ID: ${notification.id}) - ${daysAgo} jour(s) ago`);
    }

    console.log(`🎉 ${notifications.length} notifications de test créées avec succès !`);

    // Calculer et afficher les statistiques
    const totalNotifications = await prisma.notification.count();
    const unreadNotifications = await prisma.notification.count({
      where: {
        metadata: {
          path: ['read'],
          equals: false
        }
      }
    });
    const highPriorityNotifications = await prisma.notification.count({
      where: {
        metadata: {
          path: ['priority'],
          equals: 'HIGH'
        }
      }
    });

    // Compter les notifications d'aujourd'hui
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayNotifications = await prisma.notification.count({
      where: {
        createdAt: {
          gte: startOfDay
        }
      }
    });

    console.log(`📊 Statistiques des notifications:`);
    console.log(`   Total: ${totalNotifications}`);
    console.log(`   Non lues: ${unreadNotifications}`);
    console.log(`   Aujourd'hui: ${todayNotifications}`);
    console.log(`   Priorité haute: ${highPriorityNotifications}`);

  } catch (error) {
    console.error('❌ Erreur lors du seeding des notifications:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le seeding si le script est appelé directement
if (require.main === module) {
  seedNotifications()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedNotifications };
