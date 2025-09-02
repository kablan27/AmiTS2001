
import { Metadata } from 'next';
import Image from 'next/image';
import { SignInForm } from './signin-form';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Connexion - AmiTS 2001 - INPHB',
  description: 'Connectez-vous à votre compte AmiTS 2001 - INPHB',
};

export default function SignInPage() {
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
            AmiTS 2001 - INPHB
          </h2>
          <p className="text-gray-600">
            Connectez-vous à votre espace membre
          </p>
        </div>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <Suspense fallback={<div>Chargement...</div>}>
            <SignInForm />
          </Suspense>
        </div>
        
        <div className="text-center text-sm text-gray-600">
          <p>Pas encore membre ? <a href="/auth/signup" className="text-blue-600 hover:underline">Inscrivez-vous</a></p>
        </div>
      </div>
    </div>
  );
}
