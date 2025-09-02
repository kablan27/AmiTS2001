
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export default async function TestAuth() {
  const session = await getServerSession(authOptions);
  
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Test Authentification</h1>
      
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">État de la Session</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <strong>Session présente:</strong> {session ? '✅ OUI' : '❌ NON'}
          </div>
          <div>
            <strong>Email:</strong> {session?.user?.email || 'N/A'}
          </div>
          <div>
            <strong>Nom complet:</strong> {session?.user?.name || 'N/A'}
          </div>
          <div>
            <strong>Rôle:</strong> {session?.user?.role || 'N/A'}
          </div>
          <div>
            <strong>System Admin:</strong> {session?.user?.isSystemAdmin ? '✅ OUI' : '❌ NON'}
          </div>
          <div>
            <strong>Membre Validé:</strong> {session?.user?.isValidMember ? '✅ OUI' : '❌ NON'}
          </div>
        </div>
      </div>
      
      <div className="bg-blue-100 p-4 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Conditions d'affichage des boutons</h2>
        <div className="space-y-2">
          <div>
            <strong>Boutons Modifier/Supprimer visibles si:</strong> session.user?.isSystemAdmin = true
          </div>
          <div>
            <strong>Résultat:</strong> {session?.user?.isSystemAdmin ? '✅ BOUTONS VISIBLES' : '❌ BOUTONS CACHÉS'}
          </div>
        </div>
      </div>
      
      <div className="bg-green-100 p-4 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Credentials de test</h2>
        <div className="space-y-2">
          <div><strong>Email:</strong> admin@test.com</div>
          <div><strong>Mot de passe:</strong> admin123</div>
        </div>
      </div>
      
      <div className="mt-6 space-x-4">
        <a href="/dashboard/members" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          Aller aux Membres
        </a>
        <a href="/auth/signin" className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
          Se Connecter
        </a>
        <a href="/api/auth/signout" className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
          Se Déconnecter
        </a>
      </div>
    </div>
  );
}
