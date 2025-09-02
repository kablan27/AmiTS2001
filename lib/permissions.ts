
import { UserRole } from '@prisma/client';

// Permission constants
export const PERMISSIONS = {
  // Treasury permissions
  VIEW_ALL_TRANSACTIONS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.TREASURER, UserRole.AUDITOR],
  CREATE_TRANSACTION: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.TREASURER],
  EDIT_TRANSACTION: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.TREASURER],
  DELETE_TRANSACTION: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN],
  GENERATE_RECEIPTS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.TREASURER],
  
  // User management permissions
  VIEW_ALL_MEMBERS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
  CREATE_MEMBER: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.SECRETARY_GENERAL],
  EDIT_MEMBER: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.SECRETARY_GENERAL],
  DELETE_MEMBER: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN],
  MANAGE_ROLES: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN],
  
  // Document permissions
  VIEW_ALL_DOCUMENTS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
  UPLOAD_DOCUMENTS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL, UserRole.TREASURER],
  DELETE_DOCUMENTS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.SECRETARY_GENERAL],
  
  // Event permissions
  VIEW_ALL_EVENTS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
  CREATE_EVENT: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
  EDIT_EVENT: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
  DELETE_EVENT: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT],
  
  // Aid permissions
  VIEW_ALL_AIDS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.TREASURER],
  CREATE_AID: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT],
  APPROVE_AID: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT],
  PAY_AID: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.TREASURER],
  
  // System permissions
  MANAGE_SYSTEM_SETTINGS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN],
  VIEW_DASHBOARD_STATS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.TREASURER, UserRole.AUDITOR],
  SEND_NOTIFICATIONS: [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.SECRETARY_GENERAL],
} as const;

export function hasPermission(userRole: UserRole, permission: keyof typeof PERMISSIONS): boolean {
  return PERMISSIONS[permission]?.includes(userRole as any) ?? false;
}

export function canAccessTreasuryModule(role: UserRole): boolean {
  return [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.TREASURER, UserRole.AUDITOR].includes(role as any);
}

export function canManageFinances(role: UserRole): boolean {
  return [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.TREASURER].includes(role as any);
}

export function canViewFinancialReports(role: UserRole): boolean {
  return [UserRole.SYSTEM_ADMIN, UserRole.ADMIN, UserRole.PRESIDENT, UserRole.TREASURER, UserRole.AUDITOR].includes(role as any);
}
