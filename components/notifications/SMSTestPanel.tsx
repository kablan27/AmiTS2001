
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface SMSTestPanelProps {
  isAdmin: boolean;
}

export default function SMSTestPanel({ isAdmin }: SMSTestPanelProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('SYSTEM');
  const [priority, setPriority] = useState('MEDIUM');
  const [isLoading, setIsLoading] = useState(false);
  const [smsStatus, setSmsStatus] = useState<any>(null);

  const loadSMSStatus = async () => {
    try {
      const response = await fetch('/api/notifications/sms');
      const status = await response.json();
      setSmsStatus(status);
    } catch (error) {
      console.error('Erreur chargement statut SMS:', error);
    }
  };

  const handleSendSMS = async () => {
    if (!phoneNumber || !message) {
      toast.error('Numéro de téléphone et message requis');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/notifications/sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: phoneNumber,
          message,
          type,
          priority
        })
      });

      const result = await response.json();

      if (result.success) {
        toast.success('SMS envoyé avec succès !');
        setPhoneNumber('');
        setMessage('');
      } else {
        toast.error(result.error || 'Erreur lors de l\'envoi du SMS');
      }

    } catch (error) {
      toast.error('Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSMSStatus();
  }, []);

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            L'envoi de SMS de test est réservé aux administrateurs système.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Statut du service SMS */}
      {smsStatus && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Statut du service SMS
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Service:</span>
              <Badge className={smsStatus.smsEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {smsStatus.smsEnabled ? (
                  <>
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Actif
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Inactif
                  </>
                )}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Fournisseur:</span>
              <Badge variant="outline">{smsStatus.provider}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Numéro expéditeur:</span>
              <Badge variant="secondary">{smsStatus.fromNumber}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Mode:</span>
              <Badge variant={smsStatus.testMode ? "secondary" : "default"}>
                {smsStatus.testMode ? 'Test' : 'Production'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Panel d'envoi de SMS de test */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Test d'envoi SMS
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Numéro de téléphone
              </label>
              <Input
                type="tel"
                placeholder="+225 XX XX XX XX XX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Format: +225XXXXXXXXX ou 0XXXXXXXXX
              </p>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">
                Type de notification
              </label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FINANCIAL">Finance</SelectItem>
                  <SelectItem value="EVENT">Événement</SelectItem>
                  <SelectItem value="DOCUMENT">Document</SelectItem>
                  <SelectItem value="AID">Aide</SelectItem>
                  <SelectItem value="MEMBERSHIP">Membre</SelectItem>
                  <SelectItem value="REPORT">Rapport</SelectItem>
                  <SelectItem value="SYSTEM">Système</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Priorité
            </label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HIGH">Haute</SelectItem>
                <SelectItem value="MEDIUM">Moyenne</SelectItem>
                <SelectItem value="LOW">Basse</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Message
            </label>
            <Textarea
              placeholder="Votre message SMS (max 160 caractères)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={160}
              rows={4}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Max 160 caractères</span>
              <span>{message.length}/160</span>
            </div>
          </div>

          <Button 
            onClick={handleSendSMS}
            disabled={!phoneNumber || !message || isLoading || !smsStatus?.smsEnabled}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Envoyer SMS de test
              </>
            )}
          </Button>

          {!smsStatus?.smsEnabled && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Service Twilio SMS non configuré</span>
              </div>
              <p className="text-xs text-yellow-700 mt-1">
                Configurez les variables d'environnement Twilio : 
                <strong>TWILIO_ACCOUNT_SID</strong>, <strong>TWILIO_AUTH_TOKEN</strong>, et <strong>TWILIO_PHONE_NUMBER</strong>.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
