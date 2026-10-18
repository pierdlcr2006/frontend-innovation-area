import { apiRequest, getApiUrl } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { AppNotification, NotificationPage, NotificationPreference } from '@domain/entities/notification';
import type { INotificationRepository } from '@application/ports/INotificationRepository';
import type { NotificationListParams } from '@application/dtos';

const NOTIFICATIONS_PATH = '/v1/notifications';
const RECONNECT_DELAY_MS = 5000;

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export class HttpNotificationRepository implements INotificationRepository {
  list(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage> {
    return apiRequest<NotificationPage>(`${NOTIFICATIONS_PATH}${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  history(params: NotificationListParams, signal?: AbortSignal): Promise<NotificationPage> {
    return apiRequest<NotificationPage>(`${NOTIFICATIONS_PATH}/history${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  async markRead(notificationId: string): Promise<void> {
    await apiRequest<unknown>(`${NOTIFICATIONS_PATH}/${notificationId}/read`, { method: 'PATCH', accessToken: getAccessToken() });
  }

  markAllRead(): Promise<number> {
    return apiRequest<number>(`${NOTIFICATIONS_PATH}/read-all`, { method: 'PATCH', accessToken: getAccessToken() });
  }

  async archive(notificationId: string): Promise<void> {
    await apiRequest<unknown>(`${NOTIFICATIONS_PATH}/${notificationId}/archive`, { method: 'PATCH', accessToken: getAccessToken() });
  }

  listPreferences(signal?: AbortSignal): Promise<NotificationPreference[]> {
    return apiRequest<NotificationPreference[]>(`${NOTIFICATIONS_PATH}/preferences`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  async setPreference(eventType: string, enabled: boolean): Promise<void> {
    await apiRequest<unknown>(`${NOTIFICATIONS_PATH}/preferences/${eventType}`, {
      method: 'PUT', accessToken: getAccessToken(), body: { enabled },
    });
  }

  /**
   * SSE con `fetch` (no `EventSource`): el backend exige `Authorization: Bearer`,
   * que EventSource no permite enviar. Reconecta tras errores o cierre del flujo.
   */
  subscribe(onNotification: (notification: AppNotification) => void, onError?: (error: unknown) => void): () => void {
    let closed = false;
    let controller: AbortController | null = null;
    let retryTimer: number | undefined;

    const scheduleReconnect = () => {
      if (closed) return;
      retryTimer = window.setTimeout(() => { void connect(); }, RECONNECT_DELAY_MS);
    };

    const dispatchEvent = (rawEvent: string) => {
      let eventName = 'message';
      const dataLines: string[] = [];
      rawEvent.split('\n').forEach((line) => {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      });
      if (eventName !== 'notification' || dataLines.length === 0) return;
      try {
        onNotification(JSON.parse(dataLines.join('\n')) as AppNotification);
      } catch (error) {
        onError?.(error);
      }
    };

    const connect = async () => {
      const token = getAccessToken();
      if (closed || !token) return;
      controller = new AbortController();
      try {
        const response = await fetch(getApiUrl(`${NOTIFICATIONS_PATH}/stream`), {
          headers: { Accept: 'text/event-stream', Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error(`SSE ${response.status}`);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (!closed) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
          let boundary = buffer.indexOf('\n\n');
          while (boundary !== -1) {
            dispatchEvent(buffer.slice(0, boundary));
            buffer = buffer.slice(boundary + 2);
            boundary = buffer.indexOf('\n\n');
          }
        }
      } catch (error) {
        if (closed || controller?.signal.aborted) return;
        onError?.(error);
      }
      scheduleReconnect();
    };

    void connect();
    return () => {
      closed = true;
      window.clearTimeout(retryTimer);
      controller?.abort();
    };
  }
}
