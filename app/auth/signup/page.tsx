
import { Metadata } from 'next';
import Image from 'next/image';
import { SignUpForm } from './signup-form';

export const metadata: Metadata = {
  title: 'Inscription - AmiTS 2001 - INPHB',
  description: 'Créez votre compte AmiTS 2001 - INPHB',
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 flex items-center justify-center mb-4">
            <Image
              src="/logo-amits.png"
              alt="Logo AmiTS 2001 - INPHB"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Rejoindre AmiTS 2001 - INPHB
          </h1>
          <p className="text-gray-600">
            Amicale des Techniciens Supérieurs promotion 2001 - INP-HB
          </p>
        </div>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <SignUpForm />
        </div>
        
        <div className="text-center mt-6 text-sm text-gray-600">
          <p>Déjà membre ? <a href="/auth/signin" className="text-blue-600 hover:underline">Connectez-vous</a></p>
        </div>
      </div>
    </div>
  );
}
