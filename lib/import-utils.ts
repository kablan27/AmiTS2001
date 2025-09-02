
import * as XLSX from 'xlsx';
import { UserRole, MemberStatus, TransactionType, EventType, TransactionStatus, EventStatus } from '@prisma/client';
import { ImportError, ImportValidationResult, MemberImportData, TransactionImportData, EventImportData, ImportDataType } from '@/types/import';

export class ExcelImporter {
  static parseExcelFile(buffer: Buffer, sheetName?: string): any[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];
    
    if (!sheet) {
      throw new Error(`Feuille "${sheetName || workbook.SheetNames[0]}" introuvable`);
    }

    const data = XLSX.utils.sheet_to_json(sheet, { 
      header: 1,
      raw: false,
      dateNF: 'dd/mm/yyyy'
    });

    return data;
  }

  static validateMembers(data: any[], hasHeader: boolean = true): ImportValidationResult {
    const errors: ImportError[] = [];
    const validData: MemberImportData[] = [];
    const startRow = hasHeader ? 1 : 0;

    for (let i = startRow; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 1;

      // Vérifier si la ligne n'est pas vide
      if (!row || row.length === 0 || !row.some((cell: any) => cell)) {
        continue;
      }

      const member: MemberImportData = {
        firstName: this.cleanString(row[0]),
        lastName: this.cleanString(row[1]),
        email: this.cleanString(row[2]),
        phone: this.cleanString(row[3]),
        memberNumber: this.cleanString(row[4]),
        profession: this.cleanString(row[5]),
        company: this.cleanString(row[6]),
        address: this.cleanString(row[7]),
        city: this.cleanString(row[8]),
        country: this.cleanString(row[9]) || 'Côte d\'Ivoire',
        memberStatus: this.cleanString(row[10]),
        joinDate: this.cleanString(row[11])
      };

      // Validations obligatoires
      if (!member.firstName) {
        errors.push({
          row: rowNumber,
          field: 'firstName',
          value: row[0],
          message: 'Le prénom est obligatoire'
        });
      }

      if (!member.lastName) {
        errors.push({
          row: rowNumber,
          field: 'lastName',
          value: row[1],
          message: 'Le nom de famille est obligatoire'
        });
      }

      if (!member.email) {
        errors.push({
          row: rowNumber,
          field: 'email',
          value: row[2],
          message: 'L\'email est obligatoire'
        });
      } else if (!this.isValidEmail(member.email)) {
        errors.push({
          row: rowNumber,
          field: 'email',
          value: member.email,
          message: 'Format d\'email invalide'
        });
      }

      // Validation du statut de membre
      if (member.memberStatus && !this.isValidMemberStatus(member.memberStatus)) {
        errors.push({
          row: rowNumber,
          field: 'memberStatus',
          value: member.memberStatus,
          message: `Statut invalide. Valeurs acceptées: ${Object.values(MemberStatus).join(', ')}`
        });
      }

      // Validation de la date d'adhésion
      if (member.joinDate && !this.isValidDate(member.joinDate)) {
        errors.push({
          row: rowNumber,
          field: 'joinDate',
          value: member.joinDate,
          message: 'Format de date invalide (utilisez DD/MM/YYYY)'
        });
      }

      validData.push(member);
    }

    return {
      isValid: errors.length === 0,
      data: validData,
      errors
    };
  }

  static validateTransactions(data: any[], hasHeader: boolean = true): ImportValidationResult {
    const errors: ImportError[] = [];
    const validData: TransactionImportData[] = [];
    const startRow = hasHeader ? 1 : 0;

    for (let i = startRow; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 1;

      if (!row || row.length === 0 || !row.some((cell: any) => cell)) {
        continue;
      }

      const transaction: TransactionImportData = {
        type: this.cleanString(row[0]),
        amount: this.parseNumber(row[1]) || 0,
        description: this.cleanString(row[2]),
        memberEmail: this.cleanString(row[3]),
        memberNumber: this.cleanString(row[4]),
        paymentMethod: this.cleanString(row[5]),
        transactionDate: this.cleanString(row[6]),
        fiscalYear: this.cleanString(row[7]),
        quarter: this.cleanString(row[8])
      };

      // Validations obligatoires
      if (!transaction.type) {
        errors.push({
          row: rowNumber,
          field: 'type',
          value: row[0],
          message: 'Le type de transaction est obligatoire'
        });
      } else if (!this.isValidTransactionType(transaction.type)) {
        errors.push({
          row: rowNumber,
          field: 'type',
          value: transaction.type,
          message: `Type invalide. Valeurs acceptées: ${Object.values(TransactionType).join(', ')}`
        });
      }

      if (transaction.amount === null || transaction.amount === undefined || isNaN(transaction.amount) || transaction.amount <= 0) {
        errors.push({
          row: rowNumber,
          field: 'amount',
          value: row[1],
          message: 'Le montant doit être un nombre positif'
        });
      }

      if (!transaction.fiscalYear) {
        errors.push({
          row: rowNumber,
          field: 'fiscalYear',
          value: row[7],
          message: 'L\'année fiscale est obligatoire'
        });
      }

      if (transaction.transactionDate && !this.isValidDate(transaction.transactionDate)) {
        errors.push({
          row: rowNumber,
          field: 'transactionDate',
          value: transaction.transactionDate,
          message: 'Format de date invalide (utilisez DD/MM/YYYY)'
        });
      }

      validData.push(transaction);
    }

    return {
      isValid: errors.length === 0,
      data: validData,
      errors
    };
  }

  static validateEvents(data: any[], hasHeader: boolean = true): ImportValidationResult {
    const errors: ImportError[] = [];
    const validData: EventImportData[] = [];
    const startRow = hasHeader ? 1 : 0;

    for (let i = startRow; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 1;

      if (!row || row.length === 0 || !row.some((cell: any) => cell)) {
        continue;
      }

      const event: EventImportData = {
        title: this.cleanString(row[0]),
        description: this.cleanString(row[1]),
        type: this.cleanString(row[2]),
        date: this.cleanString(row[3]),
        endDate: this.cleanString(row[4]),
        location: this.cleanString(row[5]),
        address: this.cleanString(row[6]),
        organizer: this.cleanString(row[7]),
        maxParticipants: this.parseNumber(row[8]) || undefined,
        price: this.parseNumber(row[9]) || 0
      };

      // Validations obligatoires
      if (!event.title) {
        errors.push({
          row: rowNumber,
          field: 'title',
          value: row[0],
          message: 'Le titre est obligatoire'
        });
      }

      if (!event.description) {
        errors.push({
          row: rowNumber,
          field: 'description',
          value: row[1],
          message: 'La description est obligatoire'
        });
      }

      if (!event.type) {
        errors.push({
          row: rowNumber,
          field: 'type',
          value: row[2],
          message: 'Le type d\'événement est obligatoire'
        });
      } else if (!this.isValidEventType(event.type)) {
        errors.push({
          row: rowNumber,
          field: 'type',
          value: event.type,
          message: `Type invalide. Valeurs acceptées: ${Object.values(EventType).join(', ')}`
        });
      }

      if (!event.date) {
        errors.push({
          row: rowNumber,
          field: 'date',
          value: row[3],
          message: 'La date est obligatoire'
        });
      } else if (!this.isValidDate(event.date)) {
        errors.push({
          row: rowNumber,
          field: 'date',
          value: event.date,
          message: 'Format de date invalide (utilisez DD/MM/YYYY)'
        });
      }

      if (!event.location) {
        errors.push({
          row: rowNumber,
          field: 'location',
          value: row[5],
          message: 'Le lieu est obligatoire'
        });
      }

      if (!event.organizer) {
        errors.push({
          row: rowNumber,
          field: 'organizer',
          value: row[7],
          message: 'L\'organisateur est obligatoire'
        });
      }

      if (event.endDate && !this.isValidDate(event.endDate)) {
        errors.push({
          row: rowNumber,
          field: 'endDate',
          value: event.endDate,
          message: 'Format de date de fin invalide (utilisez DD/MM/YYYY)'
        });
      }

      validData.push(event);
    }

    return {
      isValid: errors.length === 0,
      data: validData,
      errors
    };
  }

  // Utilitaires de validation
  private static cleanString(value: any): string {
    if (value === null || value === undefined) return '';
    return String(value).trim();
  }

  private static parseNumber(value: any): number | null {
    if (value === null || value === undefined || value === '') return null;
    const num = Number(value);
    return isNaN(num) ? null : num;
  }

  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private static isValidDate(dateString: string): boolean {
    if (!dateString) return false;
    
    // Accepter les formats DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD
    const dateRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$|^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/;
    
    if (!dateRegex.test(dateString)) return false;
    
    try {
      const date = new Date(dateString);
      return date instanceof Date && !isNaN(date.getTime());
    } catch {
      return false;
    }
  }

  private static isValidMemberStatus(status: string): boolean {
    return Object.values(MemberStatus).includes(status.toUpperCase() as MemberStatus);
  }

  private static isValidTransactionType(type: string): boolean {
    return Object.values(TransactionType).includes(type.toUpperCase() as TransactionType);
  }

  private static isValidEventType(type: string): boolean {
    return Object.values(EventType).includes(type.toUpperCase() as EventType);
  }

  // Conversion des données pour la base de données
  static convertMemberData(data: MemberImportData[]): any[] {
    return data.map(member => ({
      ...member,
      memberStatus: member.memberStatus ? member.memberStatus.toUpperCase() as MemberStatus : MemberStatus.ADHERENT,
      joinDate: member.joinDate ? this.parseDate(member.joinDate) : new Date(),
      role: UserRole.MEMBER,
      graduationYear: "2001",
      isValidMember: true,
      country: member.country || 'Côte d\'Ivoire'
    }));
  }

  static convertTransactionData(data: TransactionImportData[]): any[] {
    return data.map(transaction => ({
      ...transaction,
      type: transaction.type.toUpperCase() as TransactionType,
      status: TransactionStatus.COMPLETED,
      transactionDate: transaction.transactionDate ? this.parseDate(transaction.transactionDate) : new Date()
    }));
  }

  static convertEventData(data: EventImportData[]): any[] {
    return data.map(event => ({
      ...event,
      type: event.type.toUpperCase() as EventType,
      status: EventStatus.UPCOMING,
      date: this.parseDate(event.date),
      endDate: event.endDate ? this.parseDate(event.endDate) : null,
      createdBy: 'system', // À remplacer par l'ID de l'utilisateur connecté
      price: event.price || 0
    }));
  }

  private static parseDate(dateString: string): Date {
    // Parser différents formats de date
    const formats = [
      /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,  // DD/MM/YYYY ou DD-MM-YYYY
      /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/   // YYYY/MM/DD ou YYYY-MM-DD
    ];

    for (const format of formats) {
      const match = dateString.match(format);
      if (match) {
        if (match[3]) {
          // Format DD/MM/YYYY
          return new Date(parseInt(match[3]), parseInt(match[2]) - 1, parseInt(match[1]));
        } else {
          // Format YYYY/MM/DD
          return new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
        }
      }
    }

    // Fallback vers Date.parse
    return new Date(dateString);
  }

  // Génération de templates Excel
  static generateMembersTemplate(): Buffer {
    const headers = [
      'Prénom*', 'Nom*', 'Email*', 'Téléphone', 'Numéro Membre', 
      'Profession', 'Entreprise', 'Adresse', 'Ville', 'Pays',
      'Statut Membre', 'Date Adhésion'
    ];

    const exampleData = [
      ['John', 'DOE', 'john.doe@example.com', '+225 01 23 45 67 89', 'MBR001', 
       'Ingénieur', 'TechCorp', '123 Rue des Ingénieurs', 'Abidjan', 'Côte d\'Ivoire',
       'ACTIVE', '01/01/2024'],
      ['Jane', 'SMITH', 'jane.smith@example.com', '+225 02 34 56 78 90', 'MBR002',
       'Consultante', 'ConseilPro', '456 Avenue Business', 'Yamoussoukro', 'Côte d\'Ivoire',
       'MEMBER', '15/02/2024']
    ];

    const ws = XLSX.utils.aoa_to_sheet([headers, ...exampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Membres');

    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }

  static generateTransactionsTemplate(): Buffer {
    const headers = [
      'Type*', 'Montant*', 'Description', 'Email Membre', 'Numéro Membre',
      'Mode Paiement', 'Date Transaction', 'Année Fiscale*', 'Trimestre'
    ];

    const exampleData = [
      ['ADHESION_COTISATION', '50000', 'Cotisation d\'adhésion 2024', 'john.doe@example.com', 'MBR001',
       'MOBILE_MONEY', '01/01/2024', '2024', 'Q1'],
      ['QUARTERLY_COTISATION', '25000', 'Cotisation trimestrielle Q1', 'jane.smith@example.com', 'MBR002',
       'BANK_TRANSFER', '15/01/2024', '2024', 'Q1']
    ];

    const ws = XLSX.utils.aoa_to_sheet([headers, ...exampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transactions');

    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }

  static generateEventsTemplate(): Buffer {
    const headers = [
      'Titre*', 'Description*', 'Type*', 'Date*', 'Date Fin', 'Lieu*',
      'Adresse*', 'Organisateur*', 'Participants Max', 'Prix'
    ];

    const exampleData = [
      ['Assemblée Générale 2024', 'Assemblée générale annuelle de l\'association', 'MEETING',
       '15/03/2024', '15/03/2024', 'Hôtel Ivoire', 'Boulevard de la République, Abidjan',
       'Bureau Exécutif', '200', '0'],
      ['Formation Leadership', 'Formation sur les techniques de leadership', 'TRAINING',
       '20/04/2024', '21/04/2024', 'Centre de Formation INPHB', 'Campus INPHB Yamoussoukro',
       'Comité Formation', '50', '15000']
    ];

    const ws = XLSX.utils.aoa_to_sheet([headers, ...exampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Événements');

    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  }
}
