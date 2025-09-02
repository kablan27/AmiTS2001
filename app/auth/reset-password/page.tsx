
import { Metadata } from 'next';
import { ResetPasswordForm } from './reset-password-form';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Réinitialisation de mot de passe - AmiTS 2001 - INPHB',
  description: 'Créez un nouveau mot de passe pour votre compte AmiTS 2001 - INPHB',
};

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Nouveau mot de passe
          </h2>
          <p className="text-gray-600">
            Créez un nouveau mot de passe sécurisé pour votre compte
          </p>
        </div>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <Suspense fallback={<div>Chargement...</div>}>
            <ResetPasswordForm />
          </Suspense>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link 
              href="/auth/signin" 
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
