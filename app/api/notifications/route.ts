
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isValidMember && !session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter');
    const type = searchParams.get('type');
    const priority = searchParams.get('priority');

    console.log('🔔 Récupération des notifications pour:', session.user.email);

    // Construire la requête avec les filtres
    const where: any = {
      OR: [
        { isGlobal: true },
        { recipientId: session.user.id },
        { recipientRole: session.user.role }
      ]
    };

    if (type && type !== 'all') {
      where.type = type;
    }

    if (priority && priority !== 'all') {
      where.metadata = {
        path: ['priority'],
        equals: priority
      };
    }

    // Récupérer les notifications avec les utilisateurs liés
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      take: 50 // Limiter à 50 notifications récentes
    });

    console.log(`✅ Trouvé ${notifications.length} notifications`);

    // Calculer les statistiques
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const unreadNotifications = notifications.filter(n => {
      const metadata = n.metadata as any;
      return !metadata?.read;
    });
    const todayNotifications = notifications.filter(n => {
      const notifDate = new Date(n.createdAt);
      return notifDate >= today;
    });
    const highPriorityNotifications = notifications.filter(n => {
      const metadata = n.metadata as any;
      return metadata?.priority === 'HIGH';
    });

    const stats = {
      total: notifications.length,
      unread: unreadNotifications.length,
      today: todayNotifications.length,
      highPriority: highPriorityNotifications.length
    };

    // Formatter les notifications pour l'interface
    const formattedNotifications = notifications.map(notification => {
      const metadata = notification.metadata as any;
      return {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        priority: metadata?.priority || 'MEDIUM',
        status: metadata?.read ? 'READ' : 'UNREAD',
        createdDate: notification.createdAt.toISOString(),
        relatedUser: metadata?.author || 'Système',
        relatedModule: metadata?.module || 'System',
        actionUrl: metadata?.actionUrl || null,
        metadata: notification.metadata
      };
    });

    return NextResponse.json({
      notifications: formattedNotifications,
      stats
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des notifications:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des notifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.isSystemAdmin) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { type, title, message, recipientId, recipientRole, isGlobal, priority, module, actionUrl } = await request.json();

    if (!type || !title || !message) {
      return NextResponse.json(
        { error: 'Type, titre et message sont requis' },
        { status: 400 }
      );
    }

    console.log('📝 Création d\'une nouvelle notification:', { type, title, isGlobal });

    const notification = await prisma.notification.create({
      data: {
        type,
        title,
        message,
        recipientId: recipientId || null,
        recipientRole: recipientRole || null,
        isGlobal: isGlobal || false,
        metadata: {
          priority: priority || 'MEDIUM',
          module: module || 'System',
          actionUrl: actionUrl || null,
          author: `${session.user.firstName} ${session.user.lastName}`,
          read: false
        }
      }
    });

    console.log('✅ Notification créée avec l\'ID:', notification.id);

    return NextResponse.json({
      notification: {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        createdDate: notification.createdAt.toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la création de la notification:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la notification' },
      { status: 500 }
    );
  }
}
