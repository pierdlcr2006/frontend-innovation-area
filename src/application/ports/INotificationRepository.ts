import type { AppNotification, NotificationPage, NotificationPreference } from '@domain/entities/notification';
import type { NotificationListParams } from '@application/dtos';

export interface INotificationRepository {
  // Centro: avisos no archivados (filtrables por leídos/no leídos).
  list(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage>;
  // Historial: avisos archivados.
  history(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage>;
  markRead(notificationId: string): Promise<void>;
  markAllRead(): Promise<number>;
  archive(notificationId: string): Promise<void>;
  listPreferences(signal?: AbortSignal): Promise<NotificationPreference[]>;
  setPreference(eventType: string, enabled: boolean): Promise<void>;
  // Alertas en vivo (SSE). Devuelve una función para cerrar la suscripción.
  subscribe(onNotification: (notification: AppNotification) => void, onError?: (error: unknown) => void): () => void;
}
