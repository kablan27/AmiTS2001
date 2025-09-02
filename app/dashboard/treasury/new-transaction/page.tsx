
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { canManageFinances } from '@/lib/permissions';
import { NewTransactionForm } from './new-transaction-form';

export const metadata = {
  title: 'Nouvelle Transaction - AmiTS 2001 - INPHB',
  description: 'Créer une nouvelle transaction financière',
};

export default async function NewTransactionPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  const userRole = session.user.role as any;
  
  if (!canManageFinances(userRole)) {
    redirect('/dashboard/treasury?error=access_denied');
  }

  return <NewTransactionForm user={session.user} />;
}
