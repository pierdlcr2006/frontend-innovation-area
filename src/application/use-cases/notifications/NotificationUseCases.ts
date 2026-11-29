import type { AppNotification, NotificationPage, NotificationPreference } from '@domain/entities/notification';
import type { INotificationRepository } from '@application/ports/INotificationRepository';
import type { NotificationListParams } from '@application/dtos';

export class ListNotifications {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage> {
    return this.repo.list(params, signal);
  }
}

export class ListNotificationHistory {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage> {
    return this.repo.history(params, signal);
  }
}

export class MarkNotificationRead {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(notificationId: string): Promise<void> {
    return this.repo.markRead(notificationId);
  }
}

export class MarkAllNotificationsRead {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(): Promise<number> {
    return this.repo.markAllRead();
  }
}

export class ArchiveNotification {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(notificationId: string): Promise<void> {
    return this.repo.archive(notificationId);
  }
}

export class ListNotificationPreferences {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<NotificationPreference[]> {
    return this.repo.listPreferences(signal);
  }
}

export class SetNotificationPreference {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(eventType: string, enabled: boolean): Promise<void> {
    return this.repo.setPreference(eventType, enabled);
  }
}

export class SubscribeToNotifications {
  private readonly repo: INotificationRepository;
  constructor(repo: INotificationRepository) { this.repo = repo; }
  execute(onNotification: (notification: AppNotification) => void, onError?: (error: unknown) => void): () => void {
    return this.repo.subscribe(onNotification, onError);
  }
}
