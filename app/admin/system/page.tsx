
import { Metadata } from 'next';
import SystemAdminPanel from '@/components/admin/SystemAdminPanel';

export const metadata: Metadata = {
  title: 'Administration Système - AmiTS 2001 - INPHB',
  description: 'Panneau d\'administration système pour l\'application AmiTS 2001 - INPHB',
};

export default async function SystemAdminPage() {
  return <SystemAdminPanel />;
}
