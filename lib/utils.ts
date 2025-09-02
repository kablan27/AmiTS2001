import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

/**
 * Traduit les rôles en français
 */
export function translateRole(role: string): string {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return 'Administrateur Système';
    case 'ADMIN':
      return 'Administrateur';
    case 'PRESIDENT':
      return 'Président';
    case 'TREASURER':
      return 'Trésorier';
    case 'SECRETARY_GENERAL':
      return 'Secrétaire Général';
    case 'ORGANIZATION_SECRETARY':
      return 'Secrétaire à l\'Organisation';
    case 'AUDITOR':
      return 'Auditeur';
    case 'MEMBER':
      return 'Membre';
    default:
      return role;
  }
}

/**
 * Retourne la couleur appropriée pour le badge d'un rôle
 */
export function getRoleBadgeColor(role: string): string {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return 'bg-purple-100 text-purple-800';
    case 'ADMIN':
      return 'bg-red-100 text-red-800';
    case 'PRESIDENT':
      return 'bg-blue-100 text-blue-800';
    case 'TREASURER':
      return 'bg-green-100 text-green-800';
    case 'SECRETARY_GENERAL':
      return 'bg-yellow-100 text-yellow-800';
    case 'ORGANIZATION_SECRETARY':
      return 'bg-orange-100 text-orange-800';
    case 'AUDITOR':
      return 'bg-indigo-100 text-indigo-800';
    case 'MEMBER':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * Vérifie si un rôle fait partie du bureau exécutif
 */
export function isExecutiveRole(role: string): boolean {
  const executiveRoles = [
    'PRESIDENT',
    'TREASURER',
    'SECRETARY_GENERAL',
    'ORGANIZATION_SECRETARY'
  ];
  return executiveRoles.includes(role);
}

/**
 * Retourne les rôles du bureau exécutif
 */
export function getExecutiveRoles(): Array<{value: string, label: string}> {
  return [
    { value: 'PRESIDENT', label: 'Président' },
    { value: 'TREASURER', label: 'Trésorier' },
    { value: 'SECRETARY_GENERAL', label: 'Secrétaire Général' },
    { value: 'ORGANIZATION_SECRETARY', label: 'Secrétaire à l\'Organisation' }
  ];
}