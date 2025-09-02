'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useSession } from 'next-auth/react';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EmailConfigPage() {
  const { data: session } = useSession();

  // Vérifier les permissions d'administration
  if (session && session.user.role !== 'SYSTEM_ADMIN') {
    window.location.href = '/dashboard';
    return null;
  }

  if (!session || session.user.role !== 'SYSTEM_ADMIN') {
    return <div>Accès refusé</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Page non disponible
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Cette page "Config Email" a été supprimée car elle n'est plus nécessaire.
              <br />
              <strong>Le système SMTP est déjà configuré et fonctionne parfaitement.</strong>
              <br />
              Aucune configuration supplémentaire n'est requise.
            </AlertDescription>
          </Alert>
          
          <div className="mt-6">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour au Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}