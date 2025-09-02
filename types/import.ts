
// Types pour l'importation Excel
export interface ImportResult {
  success: number;
  errors: number;
  warnings: number;
  messages: string[];
  data?: any[];
}

export interface ImportError {
  row: number;
  field: string;
  value: any;
  message: string;
}

export interface ImportValidationResult {
  isValid: boolean;
  data: any[];
  errors: ImportError[];
}

// Types spécifiques pour chaque type d'importation
export interface MemberImportData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  memberNumber?: string;
  profession?: string;
  company?: string;
  address?: string;
  city?: string;
  country?: string;
  memberStatus?: string;
  joinDate?: string;
}

export interface TransactionImportData {
  type: string;
  amount: number;
  description?: string;
  memberEmail?: string;
  memberNumber?: string;
  paymentMethod?: string;
  transactionDate?: string;
  fiscalYear: string;
  quarter?: string;
}

export interface EventImportData {
  title: string;
  description: string;
  type: string;
  date: string;
  endDate?: string;
  location: string;
  address: string;
  organizer: string;
  maxParticipants?: number;
  price?: number;
}

export type ImportDataType = 'members' | 'transactions' | 'events';

export interface ImportConfig {
  type: ImportDataType;
  hasHeader: boolean;
  sheetName?: string;
  mapping: { [key: string]: string };
}
