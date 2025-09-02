
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page supprimée - AmiTS 2001 - INPHB',
  description: 'Cette page n\'est plus disponible',
};

export default async function EmailSolutionsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'SYSTEM_ADMIN') {
    redirect('/dashboard');
  }

  return (
    <div className="container mx-auto py-6">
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
              Cette page "Solutions Email" a été supprimée car elle n'est plus nécessaire.
              <br />
              <strong>Le système SMTP fonctionne parfaitement et ne nécessite plus de configuration supplémentaire.</strong>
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
