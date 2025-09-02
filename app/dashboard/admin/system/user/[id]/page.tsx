
import { Metadata } from 'next';
import UserDetailsView from '@/components/admin/UserDetailsView';

export const metadata: Metadata = {
  title: 'Détails Utilisateur - Administration Système',
  description: 'Visualisation et modification des détails d\'un utilisateur',
};

interface Props {
  params: {
    id: string;
  };
}

export default async function UserDetailsPage({ params }: Props) {
  return <UserDetailsView userId={params.id} />;
}
