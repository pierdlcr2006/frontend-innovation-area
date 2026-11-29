import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useNotificationStore } from '@infrastructure/store/useNotificationStore';
import type { AppNotification } from '@domain';

/**
 * Feed de la campana del Topbar: últimos avisos + contador de no leídas, y
 * alertas en vivo vía SSE mientras haya sesión. Reutiliza el store compartido.
 */
export function useNotificationFeed() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const { latest, unreadCount, setSnapshot, pushLive, markReadLocal, removeLocal, markAllReadLocal } = useNotificationStore();
  const [isLoading, setIsLoading] = useState(false);
  const [liveNotification, setLiveNotification] = useState<AppNotification | null>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    try {
      const page = await container.notifications.list.execute({ page: 0, size: 8 }, signal);
      if (!signal?.aborted) setSnapshot(page.content ?? [], page.unreadCount ?? 0);
    } catch {
      // La campana no bloquea la navegación si el centro falla.
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [setSnapshot]);

  useEffect(() => {
    setSnapshot([], 0);
    setLiveNotification(null);
  }, [userId, setSnapshot]);

  useEffect(() => {
    if (!accessToken) return undefined;
    const controller = new AbortController();
    void refresh(controller.signal);
    const unsubscribe = container.notifications.subscribe.execute((notification) => {
      pushLive(notification);
      setLiveNotification(notification);
    });
    return () => { controller.abort(); unsubscribe(); };
  }, [accessToken, userId, refresh, pushLive]);

  const markRead = useCallback(async (notificationId: string) => {
    markReadLocal(notificationId);
    await container.notifications.markRead.execute(notificationId).catch(() => refresh());
  }, [markReadLocal, refresh]);

  const markAllRead = useCallback(async () => {
    markAllReadLocal();
    await container.notifications.markAllRead.execute().catch(() => refresh());
  }, [markAllReadLocal, refresh]);

  const archive = useCallback(async (notificationId: string) => {
    removeLocal(notificationId);
    await container.notifications.archive.execute(notificationId).catch(() => refresh());
  }, [removeLocal, refresh]);

  return {
    latest,
    unreadCount,
    isLoading,
    liveNotification,
    dismissLive: () => setLiveNotification(null),
    refresh: () => refresh(),
    markRead,
    markAllRead,
    archive,
  };
}
