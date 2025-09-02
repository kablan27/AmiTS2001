
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarInitials } from '@/components/ui/avatar';
import { 
  Settings,
  User,
  Bell,
  Shield,
  Eye,
  Lock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Camera,
  Save,
  Key,
  Smartphone,
  Globe,
  Database,
  Download,
  Trash2,
  Cog
} from 'lucide-react';
import { EmailTestModal } from '@/components/EmailTestModal';

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  const user = session.user;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-2">
            Gérez vos préférences et paramètres de compte
          </p>
        </div>
        <Badge className="bg-blue-100 text-blue-800">
          {user?.role} • {user?.memberStatus}
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className={`grid w-full ${user?.role === 'SYSTEM_ADMIN' ? 'grid-cols-7' : 'grid-cols-6'}`}>
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="security">Sécurité</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Confidentialité</TabsTrigger>
          <TabsTrigger value="preferences">Préférences</TabsTrigger>
          <TabsTrigger value="data">Mes Données</TabsTrigger>
          {user?.role === 'SYSTEM_ADMIN' && (
            <TabsTrigger value="system">Système</TabsTrigger>
          )}
        </TabsList>

        {/* Onglet Profil */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Photo de profil */}
              <div className="flex items-center space-x-6">
                <Avatar className="h-24 w-24">
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xl font-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </h3>
                  <p className="text-gray-600">{user?.email}</p>
                  <div className="mt-2">
                    <Button variant="outline" size="sm">
                      <Camera className="h-4 w-4 mr-2" />
                      Changer la photo
                    </Button>
                  </div>
                </div>
              </div>

              {/* Formulaire */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input id="firstName" defaultValue={user?.firstName || ''} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <Input id="lastName" defaultValue={user?.lastName || ''} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input id="email" type="email" className="pl-10" defaultValue={user?.email || ''} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input id="phone" type="tel" className="pl-10" placeholder="+225 XX XX XX XX" />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Adresse</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input id="address" className="pl-10" placeholder="Votre adresse complète" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="graduation">Année de Diplôme</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner l'année" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 20 }, (_, i) => 2024 - i).map((year) => (
                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Spécialisation</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Votre spécialisation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="genie-civil">Génie Civil</SelectItem>
                      <SelectItem value="genie-industriel">Génie Industriel</SelectItem>
                      <SelectItem value="genie-electrique">Génie Électrique</SelectItem>
                      <SelectItem value="informatique">Informatique</SelectItem>
                      <SelectItem value="genie-chimique">Génie Chimique</SelectItem>
                      <SelectItem value="genie-minier">Génie Minier</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder les modifications
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Sécurité */}
        <TabsContent value="security" className="space-y-6">
          {/* Changement de mot de passe */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Mot de passe
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                <Input id="currentPassword" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                <Input id="newPassword" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                <Input id="confirmPassword" type="password" />
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Changer le mot de passe
              </Button>
            </CardContent>
          </Card>

          {/* Authentification à deux facteurs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Authentification à deux facteurs (2FA)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Authentification par SMS</h4>
                  <p className="text-sm text-gray-600">
                    Recevez un code de vérification par SMS lors de la connexion
                  </p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Application d'authentification</h4>
                  <p className="text-sm text-gray-600">
                    Utilisez une app comme Google Authenticator ou Authy
                  </p>
                </div>
                <Switch />
              </div>
              <div className="pt-2">
                <Button variant="outline">
                  <Key className="h-4 w-4 mr-2" />
                  Configurer l'authentification
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sessions actives */}
          <Card>
            <CardHeader>
              <CardTitle>Sessions actives</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Session actuelle</div>
                    <div className="text-sm text-gray-600">
                      Chrome sur Windows • Abidjan, Côte d'Ivoire
                    </div>
                    <div className="text-xs text-gray-500">Actif maintenant</div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Actuel</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Mobile</div>
                    <div className="text-sm text-gray-600">
                      Safari sur iPhone • Yamoussoukro
                    </div>
                    <div className="text-xs text-gray-500">Il y a 2 heures</div>
                  </div>
                  <Button variant="outline" size="sm">
                    Déconnecter
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Préférences de notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium mb-4">Types de notifications</h4>
                <div className="space-y-4">
                  {[
                    { key: 'financial', label: 'Transactions financières', desc: 'Cotisations, dépenses, rapports' },
                    { key: 'events', label: 'Événements', desc: 'Nouveaux événements, rappels' },
                    { key: 'documents', label: 'Documents', desc: 'Nouveaux documents disponibles' },
                    { key: 'membership', label: 'Adhésions', desc: 'Nouvelles demandes d\'adhésion' },
                    { key: 'aids', label: 'Aides & Soutiens', desc: 'Demandes d\'aide, approbations' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{item.label}</div>
                        <div className="text-xs text-gray-600">{item.desc}</div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Switch defaultChecked />
                          <span className="ml-2 text-xs">Email</span>
                        </div>
                        <div className="flex items-center">
                          <Switch defaultChecked />
                          <span className="ml-2 text-xs">App</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Fréquence des résumés</h4>
                <Select defaultValue="weekly">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediately">Immédiate</SelectItem>
                    <SelectItem value="daily">Quotidienne</SelectItem>
                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                    <SelectItem value="monthly">Mensuelle</SelectItem>
                    <SelectItem value="never">Jamais</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="bg-blue-600 hover:bg-blue-700">
                Sauvegarder les préférences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Confidentialité */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Paramètres de confidentialité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium mb-4">Visibilité du profil</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Profil public</div>
                      <div className="text-xs text-gray-600">
                        Permettre aux autres membres de voir votre profil complet
                      </div>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Informations de contact</div>
                      <div className="text-xs text-gray-600">
                        Afficher votre email et téléphone aux autres membres
                      </div>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Statut d'activité</div>
                      <div className="text-xs text-gray-600">
                        Montrer quand vous êtes en ligne
                      </div>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Communication</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Messages directs</div>
                      <div className="text-xs text-gray-600">
                        Permettre aux autres membres de vous envoyer des messages
                      </div>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Invitations d'événements</div>
                      <div className="text-xs text-gray-600">
                        Recevoir des invitations aux événements privés
                      </div>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <Button className="bg-blue-600 hover:bg-blue-700">
                Sauvegarder les paramètres
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Préférences */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Préférences générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="language">Langue</Label>
                  <Select defaultValue="fr">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Fuseau horaire</Label>
                  <Select defaultValue="africa/abidjan">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="africa/abidjan">Abidjan (GMT+0)</SelectItem>
                      <SelectItem value="europe/paris">Paris (GMT+1)</SelectItem>
                      <SelectItem value="america/new_york">New York (GMT-5)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Devise</Label>
                  <Select defaultValue="xof">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="xof">Franc CFA (XOF)</SelectItem>
                      <SelectItem value="eur">Euro (EUR)</SelectItem>
                      <SelectItem value="usd">Dollar US (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateFormat">Format de date</Label>
                  <Select defaultValue="dd/mm/yyyy">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Interface</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Mode sombre</div>
                      <div className="text-xs text-gray-600">
                        Utiliser le thème sombre pour l'interface
                      </div>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">Affichage compact</div>
                      <div className="text-xs text-gray-600">
                        Réduire l'espacement dans l'interface
                      </div>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>

              <Button className="bg-blue-600 hover:bg-blue-700">
                Sauvegarder les préférences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Mes Données */}
        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Gestion des données
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium mb-4">Exportation des données</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Téléchargez une copie de toutes vos données personnelles stockées dans l'application.
                </p>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter mes données
                </Button>
              </div>

              <div>
                <h4 className="font-medium mb-4">Suppression du compte</h4>
                <p className="text-sm text-gray-600 mb-4">
                  La suppression de votre compte est définitive. Toutes vos données seront supprimées et ne pourront pas être récupérées.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="deleteReason">Raison de la suppression (optionnel)</Label>
                  <Input 
                    id="deleteReason" 
                    placeholder="Pourquoi souhaitez-vous supprimer votre compte ?"
                  />
                </div>
                <Button variant="outline" className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer mon compte
                </Button>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-800 mb-2">Important</h4>
                <p className="text-sm text-yellow-700">
                  En tant que membre de l'association, certaines données (comme les transactions financières) 
                  peuvent être conservées pour des raisons légales même après la suppression de votre compte.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Système - Visible uniquement pour SYSTEM_ADMIN */}
        {user?.role === 'SYSTEM_ADMIN' && (
          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cog className="h-5 w-5" />
                  Tests & Diagnostics Système
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4">Service Email</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Testez la configuration SMTP et l&apos;envoi d&apos;emails pour diagnostiquer les problèmes de notification.
                  </p>
                  <div className="space-y-3">
                    <EmailTestModal />
                    
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-2 h-2 bg-amber-400 rounded-full mt-2"></div>
                        </div>
                        <div>
                          <h5 className="font-medium text-amber-800">Informations de Diagnostic</h5>
                          <p className="text-sm text-amber-700 mt-1">
                            Si vous rencontrez l&apos;erreur d&apos;authentification (535) avec Hostinger :
                          </p>
                          <ul className="text-sm text-amber-700 mt-2 space-y-1 list-disc list-inside">
                            <li>Vérifiez que l&apos;adresse email existe bien dans votre panneau Hostinger</li>
                            <li>Assurez-vous que le mot de passe est correct (pas le mot de passe du panneau, mais celui de l&apos;email)</li>
                            <li>Activez l&apos;option &quot;Utiliser SMTP Authentification&quot; dans les paramètres email Hostinger</li>
                            <li>Essayez les ports 587 (STARTTLS) ou 465 (SSL/TLS)</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Configuration Actuelle</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 border rounded-lg bg-gray-50">
                      <div className="text-sm font-medium text-gray-700">Serveur SMTP</div>
                      <div className="text-xs text-gray-600 mt-1">smtp.hostinger.com</div>
                    </div>
                    <div className="p-3 border rounded-lg bg-gray-50">
                      <div className="text-sm font-medium text-gray-700">Port</div>
                      <div className="text-xs text-gray-600 mt-1">587 (STARTTLS)</div>
                    </div>
                    <div className="p-3 border rounded-lg bg-gray-50">
                      <div className="text-sm font-medium text-gray-700">Adresse Expéditeur</div>
                      <div className="text-xs text-gray-600 mt-1">amits2001-inphb@amits-ci.org</div>
                    </div>
                    <div className="p-3 border rounded-lg bg-gray-50">
                      <div className="text-sm font-medium text-gray-700">Nom Expéditeur</div>
                      <div className="text-xs text-gray-600 mt-1">Bureau Executif AmiTS 2001 - INPHB</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Actions Système</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="justify-start h-auto p-4"
                      onClick={() => {
                        // Action pour vider le cache des emails
                        console.log('Cache vidé');
                      }}
                    >
                      <div className="text-left">
                        <div className="font-medium">Vider le Cache Email</div>
                        <div className="text-sm text-gray-600 mt-1">
                          Réinitialise la configuration en mémoire
                        </div>
                      </div>
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="justify-start h-auto p-4"
                      onClick={() => {
                        // Action pour recharger la configuration
                        window.location.reload();
                      }}
                    >
                      <div className="text-left">
                        <div className="font-medium">Recharger Configuration</div>
                        <div className="text-sm text-gray-600 mt-1">
                          Recharge les paramètres depuis le serveur
                        </div>
                      </div>
                    </Button>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-medium text-blue-800">Service Email Amélioré Disponible</h5>
                  <p className="text-sm text-blue-700 mt-1">
                    L&apos;application dispose maintenant d&apos;un service email amélioré avec plusieurs configurations 
                    SMTP pour une meilleure fiabilité. Il teste automatiquement différentes configurations si l&apos;une échoue.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
