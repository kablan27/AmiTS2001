'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function ResendTestPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Service Resend Supprimé
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Le service d'envoi de mail Resend a été supprimé de l'application car il ne fonctionnait pas correctement.
            <br />
            <strong>L'application utilise maintenant uniquement le service SMTP qui fonctionne parfaitement.</strong>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}