
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdDate: string;
  relatedUser: string;
  relatedModule: string;
  actionUrl?: string;
}

export type NotificationType = 
  | 'FINANCIAL'
  | 'EVENT' 
  | 'DOCUMENT'
  | 'AID'
  | 'MEMBERSHIP'
  | 'REPORT'
  | 'SYSTEM';

export type NotificationPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type NotificationStatus = 'READ' | 'UNREAD';

export interface NotificationPreferences {
  userId: string;
  email: boolean;
  app: boolean;
  sms: boolean;
  types: {
    [key in NotificationType]: {
      email: boolean;
      app: boolean;
      sms: boolean;
    };
  };
  frequency: 'immediately' | 'daily' | 'weekly' | 'never';
}

export interface SMSNotification {
  to: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
}
