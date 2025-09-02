
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function RedirectPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (status === 'loading') return; // Still loading

    if (!session) {
      // Attendre un peu avant de rediriger vers signin au cas où la session se charge
      const timer = setTimeout(() => {
        if (!session) {
          console.log('No session found, redirecting to signin');
          router.replace('/auth/signin');
        }
      }, 2000);

      return () => clearTimeout(timer);
    }

    if (session && !redirecting) {
      console.log('Session found:', session.user);
      setRedirecting(true);
      
      // Redirection basée sur le type d'utilisateur
      if (session.user.isSystemAdmin) {
        console.log('Redirecting to admin system');
        router.replace('/admin/system');
      } else {
        console.log('Redirecting to dashboard');
        router.replace('/dashboard');
      }
    }
  }, [session, status, router, redirecting]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirection en cours...</p>
        <p className="text-sm text-gray-400 mt-2">
          {status === 'loading' ? 'Chargement de la session...' : 
           session ? 'Redirection vers votre espace...' : 'Vérification des droits...'}
        </p>
        {session && (
          <p className="text-xs text-gray-300 mt-1">
            Utilisateur: {session.user.firstName} {session.user.lastName}
            {session.user.isSystemAdmin && ' (Admin)'}
          </p>
        )}
      </div>
    </div>
  );
}
