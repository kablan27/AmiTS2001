
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bell,
  Search,
  Filter,
  Calendar,
  User,
  Settings,
  Mail,
  MessageCircle,
  AlertTriangle,
  Info,
  CheckCircle,
  Clock,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Save
} from 'lucide-react';
import SMSTestPanel from '@/components/notifications/SMSTestPanel';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('all');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    total: 0,
    unread: 0,
    today: 0,
    highPriority: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [preferences, setPreferences] = useState<any>(null);
  const [savingPreferences, setSavingPreferences] = useState(false);
  
  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      redirect('/auth/signin');
    }

    loadNotifications();
    loadPreferences();
  }, [session, status]);

  const loadNotifications = async () => {
    try {
      console.log('🔄 Chargement des notifications...');
      const response = await fetch('/api/notifications');
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des notifications');
      }
      
      const data = await response.json();
      console.log('✅ Notifications chargées:', data);
      
      setNotifications(data.notifications || []);
      setStats(data.stats || {
        total: 0,
        unread: 0,
        today: 0,
        highPriority: 0
      });
    } catch (error) {
      console.error('❌ Erreur lors du chargement des notifications:', error);
      toast.error('Erreur lors du chargement des notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      console.log('🔄 Chargement des préférences...');
      const response = await fetch('/api/notifications/preferences');
      
      if (response.ok) {
        const data = await response.json();
        setPreferences(data.preferences);
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des préférences:', error);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'mark_read' }),
      });

      if (response.ok) {
        await loadNotifications(); // Recharger les notifications
        toast.success('Notification marquée comme lue');
      } else {
        throw new Error('Erreur lors du marquage');
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error('Erreur lors du marquage de la notification');
    }
  };

  const handleMarkAsUnread = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'mark_unread' }),
      });

      if (response.ok) {
        await loadNotifications();
        toast.success('Notification marquée comme non lue');
      } else {
        throw new Error('Erreur lors du marquage');
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error('Erreur lors du marquage de la notification');
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await loadNotifications();
        toast.success('Notification supprimée');
      } else {
        throw new Error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error('Erreur lors de la suppression de la notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => n.status === 'UNREAD');
      
      for (const notification of unreadNotifications) {
        await fetch(`/api/notifications/${notification.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action: 'mark_read' }),
        });
      }

      await loadNotifications();
      toast.success('Toutes les notifications marquées comme lues');
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error('Erreur lors du marquage des notifications');
    }
  };

  const handleSavePreferences = async () => {
    if (!preferences) return;

    setSavingPreferences(true);
    try {
      const response = await fetch('/api/notifications/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (response.ok) {
        toast.success('Préférences sauvegardées avec succès');
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast.error('Erreur lors de la sauvegarde des préférences');
    } finally {
      setSavingPreferences(false);
    }
  };

  const updatePreference = (type: string, method: string, value: boolean) => {
    setPreferences((prev: any) => ({
      ...prev,
      types: {
        ...prev.types,
        [type]: {
          ...prev.types[type],
          [method]: value
        }
      }
    }));
  };

  const updateFrequency = (frequency: string) => {
    setPreferences((prev: any) => ({
      ...prev,
      frequency
    }));
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'FINANCIAL':
        return <div className="h-2 w-2 bg-green-500 rounded-full"></div>;
      case 'EVENT':
        return <div className="h-2 w-2 bg-blue-500 rounded-full"></div>;
      case 'DOCUMENT':
        return <div className="h-2 w-2 bg-purple-500 rounded-full"></div>;
      case 'AID':
        return <div className="h-2 w-2 bg-orange-500 rounded-full"></div>;
      case 'MEMBERSHIP':
        return <div className="h-2 w-2 bg-pink-500 rounded-full"></div>;
      case 'REPORT':
        return <div className="h-2 w-2 bg-indigo-500 rounded-full"></div>;
      case 'SYSTEM':
        return <div className="h-2 w-2 bg-red-500 rounded-full"></div>;
      default:
        return <div className="h-2 w-2 bg-gray-500 rounded-full"></div>;
    }
  };

  const getTypeBadge = (type: string) => {
    const types = {
      'FINANCIAL': { label: 'Finance', color: 'bg-green-100 text-green-800' },
      'EVENT': { label: 'Événement', color: 'bg-blue-100 text-blue-800' },
      'DOCUMENT': { label: 'Document', color: 'bg-purple-100 text-purple-800' },
      'AID': { label: 'Aide', color: 'bg-orange-100 text-orange-800' },
      'MEMBERSHIP': { label: 'Membre', color: 'bg-pink-100 text-pink-800' },
      'REPORT': { label: 'Rapport', color: 'bg-indigo-100 text-indigo-800' },
      'SYSTEM': { label: 'Système', color: 'bg-red-100 text-red-800' }
    };
    const typeInfo = types[type as keyof typeof types] || { label: type, color: 'bg-gray-100 text-gray-800' };
    return <Badge className={typeInfo.color}>{typeInfo.label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <Badge className="bg-red-100 text-red-800">Haute</Badge>;
      case 'MEDIUM':
        return <Badge className="bg-yellow-100 text-yellow-800">Moyenne</Badge>;
      case 'LOW':
        return <Badge className="bg-green-100 text-green-800">Basse</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return `Il y a ${minutes} min`;
    } else if (diffInHours < 24) {
      const hours = Math.floor(diffInHours);
      return `Il y a ${hours}h`;
    } else if (diffInHours < 48) {
      return 'Hier';
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // Utiliser les statistiques depuis l'API
  const unreadCount = stats.unread;
  const todayCount = stats.today;

  const handleSettingsClick = () => {
    setActiveTab('settings');
  };

  const renderNotificationActions = (notification: any) => (
    <div className="flex flex-col gap-1">
      {notification.status === 'UNREAD' ? (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => handleMarkAsRead(notification.id)}
          title="Marquer comme lu"
        >
          <Eye className="h-3 w-3" />
        </Button>
      ) : (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => handleMarkAsUnread(notification.id)}
          title="Marquer comme non lu"
        >
          <EyeOff className="h-3 w-3" />
        </Button>
      )}
      <Button 
        variant="ghost" 
        size="sm" 
        className="text-red-600 hover:text-red-700"
        onClick={() => handleDeleteNotification(notification.id)}
        title="Supprimer"
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );

  const renderNotificationCard = (notification: any) => (
    <Card 
      key={notification.id} 
      className={`hover:shadow-md transition-shadow cursor-pointer ${
        notification.status === 'UNREAD' ? 'bg-blue-50/30 border-blue-200' : ''
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <div className="mt-2">
              {getTypeIcon(notification.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className={`text-sm font-semibold ${
                  notification.status === 'UNREAD' ? 'text-gray-900' : 'text-gray-700'
                }`}>
                  {notification.title}
                </h4>
                {notification.status === 'UNREAD' && (
                  <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                {notification.message}
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <User className="h-3 w-3" />
                <span>{notification.relatedUser}</span>
                <span>•</span>
                <Clock className="h-3 w-3" />
                <span>{formatDate(notification.createdDate)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <div className="flex flex-col items-end gap-1">
              {getTypeBadge(notification.type)}
              {getPriorityBadge(notification.priority)}
            </div>
            {renderNotificationActions(notification)}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-2">
            Restez informé des dernières activités de l'association
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSettingsClick}>
            <Settings className="h-4 w-4 mr-2" />
            Paramètres
          </Button>
          <Button variant="outline" onClick={handleMarkAllAsRead}>
            Tout marquer comme lu
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Bell className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <EyeOff className="h-4 w-4 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Non lues</p>
                <p className="text-2xl font-bold text-gray-900">{stats.unread}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Aujourd'hui</p>
                <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Priorité haute</p>
                <p className="text-2xl font-bold text-gray-900">{stats.highPriority}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Toutes</TabsTrigger>
          <TabsTrigger value="unread">Non lues ({unreadCount})</TabsTrigger>
          <TabsTrigger value="high-priority">Priorité haute</TabsTrigger>
          <TabsTrigger value="today">Aujourd'hui</TabsTrigger>
          <TabsTrigger value="settings">Paramètres</TabsTrigger>
        </TabsList>

        {/* Filtres et recherche */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input 
                  placeholder="Rechercher une notification..." 
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="FINANCIAL">Finance</SelectItem>
                    <SelectItem value="EVENT">Événement</SelectItem>
                    <SelectItem value="DOCUMENT">Document</SelectItem>
                    <SelectItem value="AID">Aide</SelectItem>
                    <SelectItem value="MEMBERSHIP">Membre</SelectItem>
                    <SelectItem value="REPORT">Rapport</SelectItem>
                    <SelectItem value="SYSTEM">Système</SelectItem>
                  </SelectContent>
                </Select>
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Priorité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="HIGH">Haute</SelectItem>
                    <SelectItem value="MEDIUM">Moyenne</SelectItem>
                    <SelectItem value="LOW">Basse</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value="all" className="space-y-3">
          {notifications.map(renderNotificationCard)}
        </TabsContent>

        <TabsContent value="unread" className="space-y-3">
          {notifications
            .filter(notification => notification.status === 'UNREAD')
            .map(renderNotificationCard)}
        </TabsContent>

        <TabsContent value="high-priority" className="space-y-3">
          {notifications
            .filter(notification => notification.priority === 'HIGH')
            .map(renderNotificationCard)}
        </TabsContent>

        <TabsContent value="today" className="space-y-3">
          {notifications
            .filter(notification => {
              const today = new Date();
              const notifDate = new Date(notification.createdDate);
              return notifDate.toDateString() === today.toDateString();
            })
            .map(renderNotificationCard)}
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres de notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">Types de notifications</h4>
                <div className="space-y-3">
                  {[
                    { key: 'FINANCIAL', label: 'Notifications financières', desc: 'Transactions, cotisations, rapports financiers' },
                    { key: 'EVENT', label: 'Événements', desc: 'Nouveaux événements, rappels, inscriptions' },
                    { key: 'DOCUMENT', label: 'Documents', desc: 'Nouveaux documents, mises à jour' },
                    { key: 'AID', label: 'Aides et soutiens', desc: 'Demandes d\'aide, approbations' },
                    { key: 'MEMBERSHIP', label: 'Adhésions', desc: 'Nouvelles adhésions, validations' },
                    { key: 'SYSTEM', label: 'Système', desc: 'Mises à jour, maintenance' }
                  ].map((type) => (
                    <div key={type.key} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs text-gray-600">{type.desc}</div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <label className="flex items-center">
                          <input 
                            type="checkbox" 
                            className="mr-2" 
                            checked={preferences?.types?.[type.key]?.email || false}
                            onChange={(e) => updatePreference(type.key, 'email', e.target.checked)}
                          />
                          <span className="text-xs">Email</span>
                        </label>
                        <label className="flex items-center">
                          <input 
                            type="checkbox" 
                            className="mr-2" 
                            checked={preferences?.types?.[type.key]?.app || false}
                            onChange={(e) => updatePreference(type.key, 'app', e.target.checked)}
                          />
                          <span className="text-xs">App</span>
                        </label>
                        <label className="flex items-center">
                          <input 
                            type="checkbox" 
                            className="mr-2"
                            checked={preferences?.types?.[type.key]?.sms || false}
                            onChange={(e) => updatePreference(type.key, 'sms', e.target.checked)}
                          />
                          <span className="text-xs">SMS</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">Fréquence des résumés</h4>
                <Select 
                  value={preferences?.frequency || 'immediately'} 
                  onValueChange={updateFrequency}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir la fréquence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediately">Immédiate</SelectItem>
                    <SelectItem value="daily">Quotidienne</SelectItem>
                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                    <SelectItem value="never">Jamais</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleSavePreferences}
                  disabled={savingPreferences || !preferences}
                >
                  {savingPreferences ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sauvegarde...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Sauvegarder les préférences
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Panel de test pour les admins */}
          <SMSTestPanel isAdmin={session?.user?.isSystemAdmin || false} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
