
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import {
  AccessibleDialog as Dialog,
  AccessibleDialogContent as DialogContent,
  AccessibleDialogDescription as DialogDescription,
  AccessibleDialogFooter as DialogFooter,
  AccessibleDialogHeader as DialogHeader,
  AccessibleDialogTitle as DialogTitle,
  AccessibleDialogTrigger as DialogTrigger,
} from '@/components/ui/accessible-dialog';
import { Mail, TestTube, Zap, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface TestResult {
  success: boolean;
  message?: string;
  error?: string;
  details?: string;
  messageId?: string;
  connectionMethod?: string;
  status?: {
    configured: boolean;
    provider: string;
    fromEmail: string;
    fromName: string;
  };
}

export function EmailTestModal() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [customEmail, setCustomEmail] = useState(session?.user?.email || '');
  const [customSubject, setCustomSubject] = useState('Test Email Personnalisé');
  const [customMessage, setCustomMessage] = useState('Ceci est un message de test pour vérifier le bon fonctionnement du service email AmiTS 2001 - INPHB.');
  const [testMode, setTestMode] = useState<'quick' | 'custom'>('quick');

  const handleQuickTest = async () => {
    setIsLoading(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/test-email', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      setTestResult(data);

      if (data.success) {
        toast.success('Email de test envoyé avec succès !');
      } else {
        toast.error(`Erreur: ${data.error}`);
      }

    } catch (error: any) {
      const errorData = {
        success: false,
        error: 'Erreur réseau',
        details: error.message
      };
      setTestResult(errorData);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomTest = async () => {
    if (!customEmail || !customSubject || !customMessage) {
      toast.error('Tous les champs sont requis');
      return;
    }

    setIsLoading(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: customEmail,
          subject: customSubject,
          message: customMessage
        })
      });

      const data = await response.json();
      setTestResult(data);

      if (data.success) {
        toast.success('Email personnalisé envoyé avec succès !');
      } else {
        toast.error(`Erreur: ${data.error}`);
      }

    } catch (error: any) {
      const errorData = {
        success: false,
        error: 'Erreur réseau',
        details: error.message
      };
      setTestResult(errorData);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setIsLoading(false);
    }
  };

  const renderTestResult = () => {
    if (!testResult) return null;

    return (
      <div className={`p-4 rounded-lg border-l-4 ${
        testResult.success 
          ? 'bg-green-50 border-green-400 text-green-800' 
          : 'bg-red-50 border-red-400 text-red-800'
      }`}>
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">
            {testResult.success ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600" />
            )}
          </div>
          
          <div className="flex-1">
            <h4 className="font-medium">
              {testResult.success ? 'Test Réussi !' : 'Test Échoué'}
            </h4>
            
            <p className="mt-1 text-sm">
              {testResult.success ? testResult.message : testResult.error}
            </p>
            
            {testResult.details && (
              <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                <strong>Détails:</strong> {testResult.details}
              </div>
            )}
            
            {testResult.messageId && (
              <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                <strong>ID Message:</strong> {testResult.messageId}
              </div>
            )}
            
            {testResult.connectionMethod && (
              <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                <strong>Méthode de connexion:</strong> {testResult.connectionMethod}
              </div>
            )}
            
            {testResult.status && (
              <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                <strong>Statut:</strong> {testResult.status.provider}<br/>
                <strong>De:</strong> {testResult.status.fromName} ({testResult.status.fromEmail})
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <TestTube className="mr-2 h-4 w-4" />
          Tester le Service Email
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Mail className="h-5 w-5 text-blue-600" />
            <span>Test du Service Email</span>
          </DialogTitle>
          <DialogDescription>
            Testez la configuration SMTP et l&apos;envoi d&apos;emails pour l&apos;application AmiTS 2001 - INPHB.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Mode de test */}
          <div className="flex space-x-4 border-b pb-4">
            <Button
              variant={testMode === 'quick' ? 'default' : 'outline'}
              onClick={() => setTestMode('quick')}
              size="sm"
            >
              <Zap className="mr-2 h-4 w-4" />
              Test Rapide
            </Button>
            <Button
              variant={testMode === 'custom' ? 'default' : 'outline'}
              onClick={() => setTestMode('custom')}
              size="sm"
            >
              <Mail className="mr-2 h-4 w-4" />
              Email Personnalisé
            </Button>
          </div>

          {/* Test rapide */}
          {testMode === 'quick' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-800">Test Rapide</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Teste la connexion SMTP et envoie un email à votre adresse ({session?.user?.email}).
                    </p>
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={handleQuickTest} 
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? 'Test en cours...' : 'Lancer le Test Rapide'}
              </Button>
            </div>
          )}

          {/* Test personnalisé */}
          {testMode === 'custom' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="customEmail">Adresse Email</Label>
                <Input
                  id="customEmail"
                  type="email"
                  placeholder="destinataire@example.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="customSubject">Sujet</Label>
                <Input
                  id="customSubject"
                  placeholder="Sujet de l'email"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="customMessage">Message</Label>
                <Textarea
                  id="customMessage"
                  placeholder="Votre message..."
                  rows={4}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                />
              </div>
              
              <Button 
                onClick={handleCustomTest} 
                disabled={isLoading || !customEmail || !customSubject || !customMessage}
                className="w-full"
              >
                {isLoading ? 'Envoi en cours...' : 'Envoyer l\'Email de Test'}
              </Button>
            </div>
          )}

          {/* Résultat du test */}
          {renderTestResult()}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
