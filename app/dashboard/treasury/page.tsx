
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { canAccessTreasuryModule } from '@/lib/permissions';
import { TreasuryDashboard } from './treasury-dashboard';

export const metadata = {
  title: 'Trésorerie - AmiTS 2001 - INPHB',
  description: 'Module de gestion de la trésorerie AmiTS 2001 - INPHB',
};

export default async function TreasuryPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  const userRole = session.user.role as any;
  
  if (!canAccessTreasuryModule(userRole)) {
    redirect('/dashboard?error=access_denied');
  }

  return <TreasuryDashboard user={session.user} />;
}
