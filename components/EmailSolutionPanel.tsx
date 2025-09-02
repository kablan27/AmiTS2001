
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Mail, 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Send,
  Copy,
  ExternalLink,
  Zap,
  Cloud
} from 'lucide-react';
import { toast } from 'sonner';

export default function EmailSolutionPanel() {
  const [testEmail, setTestEmail] = useState('');
  const [testing, setTesting] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosticResults, setDiagnosticResults] = useState<any>(null);
  const [testResults, setTestResults] = useState<any>(null);

  // Test du diagnostic SMTP
  const runDiagnostic = async () => {
    setDiagnosing(true);
    try {
      const response = await fetch('/api/notifications/email/diagnostic', {
        method: 'POST'
      });
      
      if (response.ok) {
        const data = await response.json();
        setDiagnosticResults(data);
        toast.success('Diagnostic terminé');
      } else {
        toast.error('Erreur lors du diagnostic');
      }
    } catch (error) {
      toast.error('Erreur réseau');
      console.error('Erreur diagnostic:', error);
    } finally {
      setDiagnosing(false);
    }
  };

  // Test du service unifié
  const testUnifiedService = async () => {
    if (!testEmail) {
      toast.error('Veuillez saisir un email de test');
      return;
    }

    setTesting(true);
    try {
      const response = await fetch('/api/notifications/email/test-unified', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testEmail })
      });
      
      if (response.ok) {
        const data = await response.json();
        setTestResults(data);
        
        if (data.success) {
          toast.success(`Email envoyé avec succès via ${data.serviceUsed}!`);
        } else {
          toast.error('Échec de l\'envoi');
        }
      } else {
        toast.error('Erreur lors du test');
      }
    } catch (error) {
      toast.error('Erreur réseau');
      console.error('Erreur test:', error);
    } finally {
      setTesting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copié dans le presse-papier');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Solutions d'Envoi d'Email - AmiTS 2001 - INPHB
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Diagnostic et solutions alternatives pour résoudre les problèmes d'envoi d'emails
          </p>
        </CardHeader>
      </Card>

      <Tabs defaultValue="solutions" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="solutions">Solutions</TabsTrigger>
          <TabsTrigger value="test">Test Unifié</TabsTrigger>
          <TabsTrigger value="smtp">Diagnostic SMTP</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
        </TabsList>

        {/* Onglet Solutions */}
        <TabsContent value="solutions">
          <div className="space-y-6">
            {/* Problème actuel */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🚨 Problème Identifié</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Erreur 535 - Authentication Failed</strong><br />
                    Votre configuration SMTP Hostinger rencontre des problèmes d'authentification.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Configuration Actuelle</h4>
                    <div className="text-sm space-y-1">
                      <div>📧 SMTP: smtp.hostinger.com</div>
                      <div>🔌 Port: 465 (SSL)</div>
                      <div>👤 Email: amits2001-inphb@amits-ci.org</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Causes Probables</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Email non créé dans le panneau Hostinger</li>
                      <li>• Mot de passe incorrect</li>
                      <li>• Configuration SMTP désactivée</li>
                      <li>• Authentification 2FA activée</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Solutions proposées */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Service Resend supprimé */}
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Service Resend Supprimé
                  </CardTitle>
                  <Badge variant="secondary">Service non fonctionnel</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Le service d'envoi de mail Resend a été supprimé de l'application car il ne fonctionnait pas correctement.
                      <br />
                      <strong>Utilisez uniquement le service SMTP qui fonctionne parfaitement.</strong>
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              {/* Solution 2: Correction SMTP */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-orange-500" />
                    Solution 2: Correction SMTP
                  </CardTitle>
                  <Badge variant="outline">Configuration manuelle</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">
                    Résolution des problèmes avec votre configuration Hostinger actuelle.
                  </p>

                  <div className="space-y-3">
                    <h5 className="font-semibold">Actions requises :</h5>
                    <ol className="text-sm space-y-2 list-decimal ml-4">
                      <li>Vérifiez que l'email existe dans votre panneau Hostinger</li>
                      <li>Testez les identifiants avec Thunderbird/Outlook</li>
                      <li>Désactivez l'authentification 2FA si activée</li>
                      <li>Activez l'accès SMTP sortant</li>
                      <li>Utilisez le port 465 avec SSL</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h5 className="font-semibold">Configuration optimisée :</h5>
                    <div className="bg-muted p-3 rounded text-sm font-mono space-y-1">
                      <div>EMAIL_HOST=smtp.hostinger.com</div>
                      <div>EMAIL_PORT=465</div>
                      <div>EMAIL_SECURE=true</div>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={runDiagnostic}
                    disabled={diagnosing}
                  >
                    {diagnosing ? 'Diagnostic...' : 'Lancer le diagnostic'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Service Resend supprimé */}
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Service Resend Supprimé
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Le service d'envoi de mail Resend a été supprimé de l'application car il ne fonctionnait pas correctement.
                    <br />
                    <strong>L'application utilise maintenant uniquement le service SMTP qui fonctionne parfaitement.</strong>
                    <br />
                    Veuillez vous concentrer sur la configuration SMTP pour vos envois d'email.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Onglet Test Unifié */}
        <TabsContent value="test">
          <Card>
            <CardHeader>
              <CardTitle>🧪 Test du Service Unifié</CardTitle>
              <p className="text-sm text-muted-foreground">
                Testez l'envoi d'email avec le meilleur service disponible
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test-email">Email de test</Label>
                <Input
                  id="test-email"
                  type="email"
                  placeholder="votre.email@exemple.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
              </div>

              <Button 
                onClick={testUnifiedService}
                disabled={testing || !testEmail}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {testing ? 'Envoi en cours...' : 'Envoyer Email de Test'}
              </Button>

              {testResults && (
                <div className="space-y-4">
                  <Alert>
                    {testResults.success ? (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>✅ Succès !</strong> Email envoyé via {testResults.serviceUsed}
                        </AlertDescription>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>❌ Échec</strong> {testResults.emailResult?.error}
                        </AlertDescription>
                      </>
                    )}
                  </Alert>

                  {testResults.serviceStatus && (
                    <div className="space-y-2">
                      <h5 className="font-semibold">Statut des Services :</h5>
                      <div className="grid gap-2">
                        {Object.entries(testResults.serviceStatus).map(([name, status]: [string, any]) => (
                          <div key={name} className="flex items-center justify-between p-2 bg-muted rounded">
                            <span className="font-medium capitalize">{name}</span>
                            <Badge variant={status.configured ? (status.working !== false ? 'default' : 'destructive') : 'secondary'}>
                              {status.configured ? (status.working !== false ? 'Configuré' : 'Erreur') : 'Non configuré'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Diagnostic SMTP */}
        <TabsContent value="smtp">
          <Card>
            <CardHeader>
              <CardTitle>🔍 Diagnostic SMTP Complet</CardTitle>
              <p className="text-sm text-muted-foreground">
                Analyse détaillée de votre configuration SMTP Hostinger
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={runDiagnostic}
                disabled={diagnosing}
                className="w-full"
              >
                {diagnosing ? 'Diagnostic en cours...' : 'Lancer le Diagnostic'}
              </Button>

              {diagnosticResults && (
                <div className="space-y-4">
                  {/* Résumé */}
                  <div className="grid gap-2 md:grid-cols-4">
                    <div className="text-center p-3 bg-muted rounded">
                      <div className="text-2xl font-bold">{diagnosticResults.summary?.totalTests || 0}</div>
                      <div className="text-sm">Tests</div>
                    </div>
                    <div className="text-center p-3 bg-green-100 rounded">
                      <div className="text-2xl font-bold text-green-600">{diagnosticResults.summary?.successful || 0}</div>
                      <div className="text-sm">Succès</div>
                    </div>
                    <div className="text-center p-3 bg-red-100 rounded">
                      <div className="text-2xl font-bold text-red-600">{diagnosticResults.summary?.failed || 0}</div>
                      <div className="text-sm">Échecs</div>
                    </div>
                    <div className="text-center p-3 bg-blue-100 rounded">
                      <div className="text-2xl font-bold text-blue-600">{diagnosticResults.summary?.workingConfigs || 0}</div>
                      <div className="text-sm">Config OK</div>
                    </div>
                  </div>

                  {/* Résultats détaillés */}
                  <div className="space-y-3">
                    {diagnosticResults.diagnostics?.map((diag: any, index: number) => (
                      <div key={index} className="border rounded p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold">{diag.test}</h5>
                          <Badge 
                            variant={
                              diag.status === 'SUCCÈS' ? 'default' :
                              diag.status === 'ÉCHEC' ? 'destructive' :
                              'secondary'
                            }
                          >
                            {diag.status}
                          </Badge>
                        </div>
                        <p className="text-sm">{diag.message}</p>
                        
                        {diag.solutions && (
                          <div className="space-y-1">
                            <h6 className="font-medium text-sm">Solutions :</h6>
                            <ul className="text-sm space-y-1">
                              {diag.solutions.map((solution: string, i: number) => (
                                <li key={i} className="text-muted-foreground">{solution}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Recommandations */}
                  {diagnosticResults.recommendations && (
                    <div className="space-y-2">
                      <h5 className="font-semibold">Recommandations :</h5>
                      <ul className="space-y-1">
                        {diagnosticResults.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="text-sm p-2 bg-muted rounded">{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Configuration */}
        <TabsContent value="config">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>📄 Variables d'Environnement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h5 className="font-semibold">Configuration SMTP (actuelle)</h5>
                  <div className="bg-muted p-3 rounded text-sm font-mono space-y-1">
                    <div>EMAIL_HOST=smtp.hostinger.com</div>
                    <div>EMAIL_PORT=465</div>
                    <div>EMAIL_SECURE=true</div>
                    <div>EMAIL_USER=amits2001-inphb@amits-ci.org</div>
                    <div>EMAIL_PASS="Root$admin2025%Wzh"</div>
                    <div>FROM_EMAIL=amits2001-inphb@amits-ci.org</div>
                    <div>FROM_NAME=Bureau Exécutif AmiTS2001</div>
                  </div>
                </div>

                <Alert className="border-orange-200 bg-orange-50">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  <AlertDescription>
                    <strong>Service Resend supprimé</strong> - Utilisez uniquement la configuration SMTP ci-dessus.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🌐 Ressources Utiles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h5 className="font-semibold">Documentation Hostinger</h5>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => window.open('https://support.hostinger.com/en/articles/1583034-how-to-configure-email-settings', '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Guide SMTP
                    </Button>
                  </div>

                  <div>
                    <h5 className="font-semibold">Service Resend</h5>
                    <Alert className="border-orange-200 bg-orange-50">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <AlertDescription className="text-sm">
                        Service supprimé - Utilisez uniquement SMTP
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>

                <Alert>
                  <Cloud className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Service unifié activé</strong><br />
                    L'application utilisera automatiquement le meilleur service SMTP disponible :
                    1. SMTP amélioré, 2. SMTP standard (Resend supprimé)
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
