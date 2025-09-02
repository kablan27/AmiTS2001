
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, 
  Send, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Settings, 
  Users, 
  Loader2,
  Eye,
  Copy
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface EmailTestPanelProps {
  isAdmin: boolean;
}

export default function EmailTestPanel({ isAdmin }: EmailTestPanelProps) {
  const [emailStatus, setEmailStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testEmail, setTestEmail] = useState({
    to: '',
    subject: '',
    message: '',
    type: 'SYSTEM' as const,
    priority: 'MEDIUM' as const,
    userName: ''
  });
  const [bulkEmail, setBulkEmail] = useState({
    recipientType: 'all' as 'all' | 'active' | 'admins' | 'custom',
    recipients: '',
    subject: '',
    message: '',
    type: 'SYSTEM' as const,
    priority: 'MEDIUM' as const
  });
  const [previewMode, setPreviewMode] = useState(false);

  // Vérifier le statut du service email
  const checkEmailStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/notifications/email');
      const data = await response.json();
      setEmailStatus(data);
    } catch (error) {
      console.error('Erreur vérification status email:', error);
      toast.error('Erreur lors de la vérification du statut email');
    } finally {
      setLoading(false);
    }
  };

  // Envoyer un email de test
  const sendTestEmail = async () => {
    if (!testEmail.to || !testEmail.subject || !testEmail.message) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/notifications/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testEmail),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Email envoyé avec succès !');
        // Réinitialiser le formulaire
        setTestEmail({
          to: '',
          subject: '',
          message: '',
          type: 'SYSTEM',
          priority: 'MEDIUM',
          userName: ''
        });
      } else {
        toast.error(data.error || 'Erreur lors de l\'envoi de l\'email');
      }
    } catch (error) {
      console.error('Erreur envoi email:', error);
      toast.error('Erreur lors de l\'envoi de l\'email');
    } finally {
      setLoading(false);
    }
  };

  // Envoyer des emails en lot
  const sendBulkEmails = async () => {
    if (!bulkEmail.subject || !bulkEmail.message) {
      toast.error('Veuillez remplir le sujet et le message');
      return;
    }

    if (bulkEmail.recipientType === 'custom' && !bulkEmail.recipients) {
      toast.error('Veuillez spécifier les adresses email');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...bulkEmail,
        recipients: bulkEmail.recipientType === 'custom' 
          ? bulkEmail.recipients.split(',').map(email => email.trim()).filter(email => email)
          : undefined
      };

      const response = await fetch('/api/notifications/bulk-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Emails envoyés avec succès !');
        // Réinitialiser le formulaire
        setBulkEmail({
          recipientType: 'all',
          recipients: '',
          subject: '',
          message: '',
          type: 'SYSTEM',
          priority: 'MEDIUM'
        });
      } else {
        toast.error(data.error || 'Erreur lors de l\'envoi des emails');
      }
    } catch (error) {
      console.error('Erreur envoi emails en lot:', error);
      toast.error('Erreur lors de l\'envoi des emails');
    } finally {
      setLoading(false);
    }
  };

  // Copier la configuration
  const copyConfiguration = () => {
    const config = `
# Configuration Email Hostinger (Recommandée)
EMAIL_HOST=smtp.hostinger.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=amits2001-inphb@amits-ci.org
EMAIL_PASS=Root$admin2025%Wzh
FROM_EMAIL=amits2001-inphb@amits-ci.org
FROM_NAME=Bureau Exécutif AmiTS2001

# Configuration alternative (si 465 ne fonctionne pas)
# EMAIL_PORT=587
# EMAIL_SECURE=false
    `.trim();
    
    navigator.clipboard.writeText(config);
    toast.success('Configuration copiée dans le presse-papiers');
  };

  // Diagnostic SMTP avancé
  const runDiagnostic = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/notifications/email/diagnostic', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (response.ok) {
        console.log('🔍 Résultats détaillés du diagnostic SMTP:', data);
        
        const summary = data.summary;
        const failedTests = data.diagnostics?.filter((d: any) => d.status === 'ÉCHEC') || [];
        const successfulConfigs = data.diagnostics?.filter((d: any) => d.status === 'SUCCÈS' && d.config) || [];
        
        if (failedTests.length > 0 && successfulConfigs.length === 0) {
          // Afficher les solutions pour erreur 535
          const hasAuth535Error = failedTests.some((test: any) => 
            test.errorCode === 535 || test.errorCode === 'EAUTH' || test.message.includes('authentification')
          );
          
          if (hasAuth535Error) {
            toast.error(
              `❌ Erreur d'authentification 535 détectée!\n\n` +
              `✅ Solutions recommandées:\n` +
              `1. Vérifiez que l'email existe dans Hostinger\n` +
              `2. Testez avec Thunderbird/Outlook d'abord\n` +
              `3. Vérifiez le mot de passe (pas de faute de frappe)\n` +
              `4. Le domaine doit être hébergé chez Hostinger\n\n` +
              `📋 Consultez la console pour plus de détails`,
              { duration: 10000 }
            );
            
            // Afficher les détails dans la console de manière organisée
            console.group('🚨 DIAGNOSTIC ERREUR 535 - SOLUTIONS');
            if (data.error535Solutions) {
              data.error535Solutions.forEach((solution: any) => {
                console.group(solution.title);
                solution.solutions.forEach((s: string) => console.log(s));
                console.groupEnd();
              });
            }
            
            console.group('📊 Résumé des tests');
            console.log(`Total des tests: ${summary.totalTests}`);
            console.log(`Tests réussis: ${summary.successful}`);
            console.log(`Tests échoués: ${summary.failed}`);
            console.log(`Configurations fonctionnelles: ${summary.workingConfigs}`);
            console.groupEnd();
            
            console.group('🔍 Détails des échecs');
            failedTests.forEach((test: any) => {
              console.group(`❌ ${test.test}`);
              console.log(`Message: ${test.message}`);
              console.log(`Code d'erreur: ${test.errorCode || 'N/A'}`);
              if (test.solutions) {
                console.log('Solutions suggérées:', test.solutions);
              }
              console.groupEnd();
            });
            console.groupEnd();
            
            console.groupEnd();
          } else {
            toast.error(`${failedTests.length} test(s) échoué(s). Voir la console pour les solutions.`);
          }
        } else if (successfulConfigs.length > 0) {
          toast.success(`✅ Configuration SMTP fonctionnelle trouvée!\n${successfulConfigs[0].test}`);
          console.log('✅ Configuration recommandée:', successfulConfigs[0]);
        } else {
          toast.success('Diagnostic terminé - Consultez la console pour les détails');
        }
        
        // Afficher les recommandations
        if (data.recommendations?.length > 0) {
          console.group('💡 Recommandations');
          data.recommendations.forEach((rec: string) => console.log(rec));
          console.groupEnd();
        }
        
        // Mettre à jour le statut
        await checkEmailStatus();
      } else {
        toast.error(data.error || 'Erreur lors du diagnostic');
      }
    } catch (error) {
      console.error('Erreur diagnostic:', error);
      toast.error('Erreur lors du diagnostic');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center text-gray-500">
            <Mail className="h-8 w-8 mr-3" />
            <p>Panneau Email réservé aux administrateurs</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Service Email - Hostinger
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="status">Statut</TabsTrigger>
            <TabsTrigger value="test">Test Simple</TabsTrigger>
            <TabsTrigger value="bulk">Envoi Groupé</TabsTrigger>
            <TabsTrigger value="config">Configuration</TabsTrigger>
          </TabsList>

          <TabsContent value="status" className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-medium">Statut du service email</h4>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={checkEmailStatus}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Settings className="h-4 w-4" />}
                  Vérifier
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={runDiagnostic}
                  disabled={loading}
                  className="text-orange-600 border-orange-300 hover:bg-orange-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertCircle className="h-4 w-4" />}
                  Diagnostic
                </Button>
              </div>
            </div>

            {emailStatus && (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-2">
                    {emailStatus.emailEnabled ? 
                      <CheckCircle className="h-5 w-5 text-green-500" /> : 
                      <XCircle className="h-5 w-5 text-red-500" />
                    }
                    <span className="font-medium">Service Email</span>
                  </div>
                  <Badge variant={emailStatus.emailEnabled ? "default" : "secondary"}>
                    {emailStatus.emailEnabled ? 'Activé' : 'Inactif'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm text-gray-600">Fournisseur</div>
                    <div className="font-medium">{emailStatus.provider}</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm text-gray-600">Email expéditeur</div>
                    <div className="font-medium">{emailStatus.fromEmail}</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm text-gray-600">Nom expéditeur</div>
                    <div className="font-medium">{emailStatus.fromName}</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-sm text-gray-600">Test connexion</div>
                    <div className="flex items-center space-x-1">
                      {emailStatus.connectionTest?.success ? 
                        <CheckCircle className="h-4 w-4 text-green-500" /> : 
                        <XCircle className="h-4 w-4 text-red-500" />
                      }
                      <span className="text-sm font-medium">
                        {emailStatus.connectionTest?.success ? 'Succès' : 'Échec'}
                      </span>
                    </div>
                    {emailStatus.connectionTest?.error && (
                      <div className="text-xs text-red-600 mt-1">
                        {emailStatus.connectionTest.error}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="test" className="space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="test-email">Email destinataire *</Label>
                  <Input
                    id="test-email"
                    type="email"
                    placeholder="email@exemple.com"
                    value={testEmail.to}
                    onChange={(e) => setTestEmail({...testEmail, to: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="test-username">Nom du destinataire</Label>
                  <Input
                    id="test-username"
                    placeholder="Jean Dupont"
                    value={testEmail.userName}
                    onChange={(e) => setTestEmail({...testEmail, userName: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="test-type">Type de notification</Label>
                  <Select value={testEmail.type} onValueChange={(value) => setTestEmail({...testEmail, type: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FINANCIAL">💰 Finance</SelectItem>
                      <SelectItem value="EVENT">📅 Événement</SelectItem>
                      <SelectItem value="DOCUMENT">📄 Document</SelectItem>
                      <SelectItem value="AID">🤝 Aide</SelectItem>
                      <SelectItem value="MEMBERSHIP">👥 Membre</SelectItem>
                      <SelectItem value="REPORT">📊 Rapport</SelectItem>
                      <SelectItem value="SYSTEM">⚙️ Système</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="test-priority">Priorité</Label>
                  <Select value={testEmail.priority} onValueChange={(value) => setTestEmail({...testEmail, priority: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HIGH">🔴 Haute</SelectItem>
                      <SelectItem value="MEDIUM">🟡 Moyenne</SelectItem>
                      <SelectItem value="LOW">🟢 Basse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="test-subject">Sujet *</Label>
                <Input
                  id="test-subject"
                  placeholder="Sujet du test email"
                  value={testEmail.subject}
                  onChange={(e) => setTestEmail({...testEmail, subject: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="test-message">Message *</Label>
                <Textarea
                  id="test-message"
                  placeholder="Contenu du message de test..."
                  rows={4}
                  value={testEmail.message}
                  onChange={(e) => setTestEmail({...testEmail, message: e.target.value})}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={sendTestEmail} 
                  disabled={loading || !emailStatus?.emailEnabled}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                  Envoyer le test
                </Button>
                <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
                  <Eye className="h-4 w-4 mr-2" />
                  {previewMode ? 'Masquer' : 'Prévisualiser'}
                </Button>
              </div>

              {!emailStatus?.emailEnabled && (
                <div className="flex items-center space-x-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <p className="text-sm text-orange-800">
                    Service email non configuré. Vérifiez la configuration dans l'onglet "Configuration".
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="bulk" className="space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bulk-recipients">Type de destinataires</Label>
                  <Select value={bulkEmail.recipientType} onValueChange={(value) => setBulkEmail({...bulkEmail, recipientType: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les membres</SelectItem>
                      <SelectItem value="active">Membres actifs</SelectItem>
                      <SelectItem value="admins">Administrateurs</SelectItem>
                      <SelectItem value="custom">Personnalisé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="bulk-type">Type de notification</Label>
                  <Select value={bulkEmail.type} onValueChange={(value) => setBulkEmail({...bulkEmail, type: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FINANCIAL">💰 Finance</SelectItem>
                      <SelectItem value="EVENT">📅 Événement</SelectItem>
                      <SelectItem value="DOCUMENT">📄 Document</SelectItem>
                      <SelectItem value="AID">🤝 Aide</SelectItem>
                      <SelectItem value="MEMBERSHIP">👥 Membre</SelectItem>
                      <SelectItem value="REPORT">📊 Rapport</SelectItem>
                      <SelectItem value="SYSTEM">⚙️ Système</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {bulkEmail.recipientType === 'custom' && (
                <div>
                  <Label htmlFor="bulk-custom-recipients">Adresses email (séparées par des virgules)</Label>
                  <Textarea
                    id="bulk-custom-recipients"
                    placeholder="email1@exemple.com, email2@exemple.com, email3@exemple.com"
                    rows={3}
                    value={bulkEmail.recipients}
                    onChange={(e) => setBulkEmail({...bulkEmail, recipients: e.target.value})}
                  />
                </div>
              )}

              <div>
                <Label htmlFor="bulk-priority">Priorité</Label>
                <Select value={bulkEmail.priority} onValueChange={(value) => setBulkEmail({...bulkEmail, priority: value as any})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HIGH">🔴 Haute</SelectItem>
                    <SelectItem value="MEDIUM">🟡 Moyenne</SelectItem>
                    <SelectItem value="LOW">🟢 Basse</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="bulk-subject">Sujet *</Label>
                <Input
                  id="bulk-subject"
                  placeholder="Sujet de l'email groupé"
                  value={bulkEmail.subject}
                  onChange={(e) => setBulkEmail({...bulkEmail, subject: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="bulk-message">Message *</Label>
                <Textarea
                  id="bulk-message"
                  placeholder="Contenu du message à envoyer à tous les destinataires..."
                  rows={5}
                  value={bulkEmail.message}
                  onChange={(e) => setBulkEmail({...bulkEmail, message: e.target.value})}
                />
              </div>

              <Button 
                onClick={sendBulkEmails} 
                disabled={loading || !emailStatus?.emailEnabled}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Users className="h-4 w-4 mr-2" />}
                Envoyer à tous les destinataires
              </Button>

              {!emailStatus?.emailEnabled && (
                <div className="flex items-center space-x-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <p className="text-sm text-orange-800">
                    Service email non configuré. Vérifiez la configuration dans l'onglet "Configuration".
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Configuration requise pour Hostinger</h4>
              
              <div className="p-4 bg-gray-50 border rounded-lg">
                <h5 className="font-medium mb-2">Variables d'environnement à ajouter :</h5>
                <div className="bg-white p-3 rounded border font-mono text-sm">
                  <div>EMAIL_HOST=smtp.hostinger.com</div>
                  <div>EMAIL_PORT=465</div>
                  <div>EMAIL_SECURE=true</div>
                  <div>EMAIL_USER=amits2001-inphb@amits-ci.org</div>
                  <div>EMAIL_PASS=Root$admin2025%Wzh</div>
                  <div>FROM_EMAIL=amits2001-inphb@amits-ci.org</div>
                  <div>FROM_NAME=Bureau Exécutif AmiTS2001</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2" 
                  onClick={copyConfiguration}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copier la configuration
                </Button>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-medium mb-2 text-blue-800">📧 Instructions Hostinger :</h5>
                <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  <li>Connectez-vous à votre panneau de contrôle Hostinger</li>
                  <li>Allez dans "Email" → "Comptes email"</li>
                  <li>Créez une adresse email pour votre domaine</li>
                  <li>Utilisez les paramètres SMTP ci-dessus</li>
                  <li>Remplacez les valeurs par vos informations réelles</li>
                  <li>Ajoutez les variables dans votre fichier .env.local</li>
                  <li>Redémarrez l'application après modification</li>
                </ol>
              </div>

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h5 className="font-medium mb-2 text-yellow-800">⚠️ Configuration alternative :</h5>
                <p className="text-sm text-yellow-700 mb-2">
                  Si le port 465 ne fonctionne pas, essayez la configuration alternative :
                </p>
                <div className="bg-white p-2 rounded border font-mono text-xs">
                  <div>EMAIL_PORT=587</div>
                  <div>EMAIL_SECURE=false</div>
                </div>
              </div>



              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h5 className="font-medium mb-3 text-red-800">🚨 Résolution erreur 535 (authentication failed) :</h5>
                
                <div className="space-y-3 text-sm text-red-700">
                  <div className="bg-white p-3 rounded-md border-l-4 border-red-400">
                    <h6 className="font-semibold mb-2">🔍 Étape 1 : Vérifications de base</h6>
                    <ul className="space-y-1 list-disc list-inside pl-2">
                      <li>L'adresse email <code>amits2001-inphb@amits-ci.org</code> existe-t-elle dans votre panneau Hostinger ?</li>
                      <li>Le domaine <code>amits-ci.org</code> est-il bien hébergé chez Hostinger ?</li>
                      <li>Le mot de passe est-il exactement <code>Root$admin2025%Wzh</code> sans erreur de frappe ?</li>
                    </ul>
                  </div>

                  <div className="bg-white p-3 rounded-md border-l-4 border-yellow-400">
                    <h6 className="font-semibold mb-2">🧪 Étape 2 : Test avec client email</h6>
                    <p className="mb-2">Testez vos identifiants avec Thunderbird ou Outlook :</p>
                    <ul className="space-y-1 list-disc list-inside pl-2">
                      <li>Serveur SMTP : <code>smtp.hostinger.com</code></li>
                      <li>Port : <code>465</code> (SSL) ou <code>587</code> (STARTTLS)</li>
                      <li>Nom d'utilisateur : <code>amits2001-inphb@amits-ci.org</code></li>
                      <li>Mot de passe : <code>Root$admin2025%Wzh</code></li>
                    </ul>
                  </div>

                  <div className="bg-white p-3 rounded-md border-l-4 border-green-400">
                    <h6 className="font-semibold mb-2">⚙️ Étape 3 : Configuration Hostinger</h6>
                    <ul className="space-y-1 list-disc list-inside pl-2">
                      <li>Connectez-vous au panneau de contrôle Hostinger</li>
                      <li>Allez dans <strong>Email → Comptes Email</strong></li>
                      <li>Vérifiez que l'email existe et est actif</li>
                      <li>Vérifiez les paramètres SMTP sortant</li>
                      <li>Désactivez l'authentification à 2 facteurs si activée</li>
                    </ul>
                  </div>

                  <div className="bg-white p-3 rounded-md border-l-4 border-blue-400">
                    <h6 className="font-semibold mb-2">🔄 Étape 4 : Solutions avancées</h6>
                    <ul className="space-y-1 list-disc list-inside pl-2">
                      <li>Réinitialisez le mot de passe de l'email</li>
                      <li>Créez une nouvelle adresse email de test</li>
                      <li>Vérifiez les logs SMTP dans Hostinger</li>
                      <li>Contactez le support Hostinger si nécessaire</li>
                    </ul>
                  </div>

                  <div className="mt-3 p-2 bg-orange-100 rounded text-orange-800 text-xs">
                    <strong>💡 Astuce :</strong> Utilisez le bouton "Diagnostic" ci-dessus pour un test automatique complet avec des solutions personnalisées.
                  </div>
                </div>
              </div>

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h5 className="font-medium mb-2 text-yellow-800">💡 Alternatives si Hostinger ne fonctionne pas :</h5>
                <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                  <li><strong>Gmail :</strong> EMAIL_HOST=smtp.gmail.com, PORT=587, utilisez un mot de passe d'application</li>
                  <li><strong>Outlook :</strong> EMAIL_HOST=smtp-mail.outlook.com, PORT=587</li>
                  <li><strong>OVH :</strong> EMAIL_HOST=ssl0.ovh.net, PORT=465</li>
                  <li><strong>Serveur de votre hébergeur :</strong> Utilisez les paramètres SMTP de votre fournisseur</li>
                </ul>
              </div>

              {emailStatus?.configuration && (
                <div className="space-y-2">
                  <h5 className="font-medium">Configuration actuelle :</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Host</div>
                      <div className="font-mono text-sm">{emailStatus.configuration.host}</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Port</div>
                      <div className="font-mono text-sm">{emailStatus.configuration.port}</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Secure</div>
                      <div className="font-mono text-sm">{emailStatus.configuration.secure}</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">User</div>
                      <div className="font-mono text-sm">{emailStatus.configuration.user}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
