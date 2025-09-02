

import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { HistoryDashboard } from './history-dashboard';

export const metadata = {
  title: 'Historique - AmiTS 2001 - INPHB',
  description: 'Gestion de l\'historique de l\'association AMITS depuis 2020',
};

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Seuls les administrateurs système peuvent accéder à l'historique
  if (!session.user.isSystemAdmin) {
    redirect('/dashboard?error=access_denied');
  }

  return <HistoryDashboard user={session.user} />;
}

