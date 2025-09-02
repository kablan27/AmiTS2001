
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { DashboardOverview } from './dashboard-overview';

export const metadata = {
  title: 'Dashboard - AmiTS 2001 - INPHB',
  description: 'Tableau de bord AmiTS 2001 - INPHB',
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return null;
  }

  return <DashboardOverview user={session.user} />;
}
