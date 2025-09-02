
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { CreateAidProgramForm } from '@/components/aids/CreateAidProgramForm';

export default async function NewAidProgramPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user?.isSystemAdmin) {
    redirect('/auth/signin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Créer un programme d'aide</h1>
        <p className="text-gray-600 mt-2">
          Créez un nouveau programme d'aide pour soutenir les membres de l'association
        </p>
      </div>

      <CreateAidProgramForm />
    </div>
  );
}
