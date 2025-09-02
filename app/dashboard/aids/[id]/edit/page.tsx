
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { EditAidProgramForm } from '@/components/aids/EditAidProgramForm';
import { prisma } from '@/lib/prisma';

interface PageProps {
  params: { id: string }
}

async function getAidProgram(id: string) {
  try {
    const program = await prisma.aidProgram.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return program;
  } catch (error) {
    console.error('Erreur lors de la récupération du programme d\'aide:', error);
    return null;
  }
}

export default async function EditAidProgramPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user?.isSystemAdmin) {
    redirect('/auth/signin');
  }

  const program = await getAidProgram(params.id);

  if (!program) {
    redirect('/dashboard/aids');
  }

  // Vérifier les permissions
  if (!session.user.isSystemAdmin && program.createdBy !== session.user.id) {
    redirect('/dashboard/aids');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Modifier le programme d'aide</h1>
        <p className="text-gray-600 mt-2">
          Modifiez les informations de votre programme d'aide
        </p>
      </div>

      <EditAidProgramForm program={program} />
    </div>
  );
}
