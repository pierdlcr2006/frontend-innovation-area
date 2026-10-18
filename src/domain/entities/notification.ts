// Entidades del módulo de notificaciones (centro personal, historial y preferencias).

export type NotificationEventType = 'APPLICATION_STATUS' | 'TEAM_INVITATION' | 'PROJECT_FEEDBACK';

export type AppNotification = {
  id: string;
  eventType: NotificationEventType | string;
  title: string;
  body: string;
  referenceType?: string | null;
  referenceId?: string | null;
  read: boolean;
  archived: boolean;
  readAt?: string | null;
  archivedAt?: string | null;
  createdAt: string;
};

export type NotificationPage = {
  content: AppNotification[];
  page: number;
  size: number;
  totalElements: number;
  unreadCount: number;
  hasNext: boolean;
};

export type NotificationPreference = {
  eventType: NotificationEventType | string;
  enabled: boolean;
};
