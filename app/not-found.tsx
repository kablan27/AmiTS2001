
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div className="max-w-md w-full">
        <Card className="text-center">
          <CardContent className="pt-8 pb-8">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <Image
                src="/logo-amits.png"
                alt="Logo AmiTS 2001 - INPHB"
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
            </div>
            
            {/* Error Content */}
            <div className="mb-6">
              <h1 className="text-6xl font-bold text-blue-600 mb-2">404</h1>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Page non trouvée
              </h2>
              <p className="text-gray-600 mb-6">
                Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
              </p>
            </div>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className="bg-blue-600 hover:bg-blue-700">
                <Link href="/dashboard">
                  <Home className="w-4 h-4 mr-2" />
                  Accueil
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/auth/signin">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Retour
                </Link>
              </Button>
            </div>
            
            {/* Association Info */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                <strong>AmiTS 2001 - INPHB</strong>
                <br />
                Amicale des Techniciens Supérieurs
                <br />
                Promotion 2001 - INP-HB
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
