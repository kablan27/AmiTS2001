
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  DollarSign, 
  Users, 
  FileText, 
  Calendar, 
  Settings,
  BarChart3,
  HandHeart,
  Bell,
  Shield,
  History,
  Upload
} from 'lucide-react';
import { canAccessTreasuryModule, canViewFinancialReports } from '@/lib/permissions';

interface User {
  role?: string;
  memberStatus?: string;
  isSystemAdmin?: boolean;
}

interface DashboardSidebarProps {
  user: User;
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname();
  
  const userRole = user?.role as any;
  // System admins get full access to treasury regardless of their role
  const canViewTreasury = user?.isSystemAdmin || canAccessTreasuryModule(userRole);
  const canViewReports = user?.isSystemAdmin || canViewFinancialReports(userRole);

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      current: pathname === '/dashboard',
    },
    {
      name: 'Trésorerie',
      href: '/dashboard/treasury',
      icon: DollarSign,
      current: pathname?.startsWith('/dashboard/treasury'),
      show: canViewTreasury,
      badge: 'Prioritaire',
    },
    {
      name: 'Membres',
      href: '/dashboard/members',
      icon: Users,
      current: pathname?.startsWith('/dashboard/members'),
    },
    {
      name: 'Documents',
      href: '/dashboard/documents',
      icon: FileText,
      current: pathname?.startsWith('/dashboard/documents'),
    },
    {
      name: 'Événements',
      href: '/dashboard/events',
      icon: Calendar,
      current: pathname?.startsWith('/dashboard/events'),
    },
    {
      name: 'Aides & Soutiens',
      href: '/dashboard/aids',
      icon: HandHeart,
      current: pathname?.startsWith('/dashboard/aids'),
    },
    {
      name: 'Rapports',
      href: '/dashboard/reports',
      icon: BarChart3,
      current: pathname?.startsWith('/dashboard/reports'),
      show: canViewReports,
    },
    {
      name: 'Notifications',
      href: '/dashboard/notifications',
      icon: Bell,
      current: pathname?.startsWith('/dashboard/notifications'),
    },
  ];

  const secondaryNavigation = [
    {
      name: 'Import Excel',
      href: '/dashboard/import',
      icon: Upload,
      current: pathname?.startsWith('/dashboard/import'),
      show: ['ADMIN', 'SYSTEM_ADMIN'].includes(userRole),
      badge: 'Excel',
    },

    {
      name: 'Historique',
      href: '/dashboard/admin/history',
      icon: History,
      current: pathname?.startsWith('/dashboard/admin/history'),
      show: user?.isSystemAdmin,
      badge: '2020',
    },
    {
      name: 'Admin Système',
      href: '/dashboard/admin/system',
      icon: Shield,
      current: pathname?.startsWith('/dashboard/admin/system'),
      show: user?.isSystemAdmin,
      badge: 'SYSTEM',
    },
    {
      name: 'Paramètres',
      href: '/dashboard/settings',
      icon: Settings,
      current: pathname?.startsWith('/dashboard/settings'),
    },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:bg-white lg:border-r lg:border-gray-200 lg:pt-16">
        <div className="flex-1 flex flex-col min-h-0 pb-4 overflow-y-auto">
          {/* Logo Section */}
          <div className="px-4 py-3 border-b border-gray-200">
            <div className="flex items-center">
              <Image
                src="/logo-amits.png"
                alt="Logo AmiTS 2001 - INPHB"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="ml-3 text-lg font-semibold text-gray-900">
                AmiTS 2001 - INPHB
              </span>
            </div>
          </div>
          
          <div className="flex-1 px-3 py-4 space-y-1">
            <nav className="space-y-2">
              {navigation.map((item) => {
                if (item.show === false) return null;
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      item.current
                        ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-600'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    )}
                  >
                    <item.icon
                      className={cn(
                        'flex-shrink-0 h-5 w-5 mr-3',
                        item.current ? 'text-blue-700' : 'text-gray-500'
                      )}
                    />
                    <span className="flex-1">{item.name}</span>
                    {item.badge && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            
            <div className="pt-6 mt-6 border-t border-gray-200">
              <nav className="space-y-2">
                {secondaryNavigation.map((item) => {
                  if (item.show === false) return null;
                  
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                        item.current
                          ? 'bg-purple-100 text-purple-700 border-r-2 border-purple-600'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
                        item.badge === 'SYSTEM' && 'bg-gradient-to-r from-purple-50 to-indigo-50'
                      )}
                    >
                      <item.icon
                        className={cn(
                          'flex-shrink-0 h-5 w-5 mr-3',
                          item.current ? 'text-purple-700' : 'text-gray-500',
                          item.badge === 'SYSTEM' && 'text-purple-600'
                        )}
                      />
                      <span className="flex-1">{item.name}</span>
                      {item.badge && (
                        <span className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          item.badge === 'SYSTEM' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        )}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
          
          {/* User role badge */}
          <div className="px-3 pb-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Votre rôle</div>
              <div className="text-sm font-medium text-gray-900">
                {user?.role} • {user?.memberStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
