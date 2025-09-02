
import { Metadata } from 'next';
import Image from 'next/image';
import { ForgotPasswordForm } from './forgot-password-form';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Mot de passe oublié - AmiTS 2001 - INPHB',
  description: 'Réinitialisez votre mot de passe AmiTS 2001 - INPHB',
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 flex items-center justify-center mb-4">
            <Image
              src="/logo-amits.png"
              alt="Logo AmiTS 2001 - INPHB"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
            />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Mot de passe oublié
          </h2>
          <p className="text-gray-600">
            Saisissez votre adresse email pour recevoir un lien de réinitialisation
          </p>
        </div>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <Suspense fallback={<div>Chargement...</div>}>
            <ForgotPasswordForm />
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
