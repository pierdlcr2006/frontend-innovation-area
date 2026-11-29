import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useNotificationStore } from '@infrastructure/store/useNotificationStore';
import { ApiClientError } from '@shared/errors';
import type { AppNotification, NotificationPreference } from '@domain';

export type NotificationTab = 'all' | 'unread' | 'archived';

const PAGE_SIZE = 15;

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  return fallback;
}

/**
 * Centro de notificaciones (página): bandeja, no leídas, historial archivado y
 * preferencias por tipo de evento. También responde invitaciones de equipo.
 */
export function useNotificationCenter() {
  const currentUserId = useAuthStore((state) => state.session?.user.id);
  const { markReadLocal, removeLocal, markAllReadLocal, setSnapshot } = useNotificationStore();
  const [tab, setTabState] = useState<NotificationTab>('all');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [respondedIds, setRespondedIds] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { page, size: PAGE_SIZE, ...(tab === 'unread' ? { read: false } : {}) };
      const result = tab === 'archived'
        ? await container.notifications.history.execute(params, signal)
        : await container.notifications.list.execute(params, signal);
      if (signal?.aborted) return;
      setItems(result.content ?? []);
      setHasNext(result.hasNext);
      setTotalElements(result.totalElements);
      setUnreadCount(result.unreadCount);
      if (tab === 'all' && page === 0) setSnapshot((result.content ?? []).slice(0, 8), result.unreadCount);
    } catch (err) {
      if (!signal?.aborted) setError(errorMessage(err, 'No pudimos cargar tus notificaciones.'));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [page, tab, setSnapshot]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    container.notifications.preferences.execute(controller.signal)
      .then((prefs) => { if (!controller.signal.aborted) setPreferences(prefs ?? []); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const setTab = useCallback((next: NotificationTab) => { setTabState(next); setPage(0); }, []);

  const markRead = useCallback(async (notificationId: string) => {
    setItems((current) => current.map((n) => (n.id === notificationId ? { ...n, read: true } : n)));
    setUnreadCount((count) => Math.max(0, count - 1));
    markReadLocal(notificationId);
    try {
      await container.notifications.markRead.execute(notificationId);
      if (tab === 'unread') await load();
    } catch {
      await load();
      setError('No se pudo marcar el aviso como leído.');
    }
  }, [load, markReadLocal, tab]);

  const markAllRead = useCallback(async () => {
    markAllReadLocal();
    try {
      await container.notifications.markAllRead.execute();
      await load();
    } catch {
      await load();
      setError('No se pudieron marcar todos los avisos como leídos.');
    }
  }, [load, markAllReadLocal]);

  const archive = useCallback(async (notificationId: string) => {
    setItems((current) => current.filter((n) => n.id !== notificationId));
    removeLocal(notificationId);
    try {
      await container.notifications.archive.execute(notificationId);
      await load();
    } catch {
      await load();
      setError('No se pudo archivar el aviso.');
    }
  }, [load, removeLocal]);

  const togglePreference = useCallback(async (eventType: string, enabled: boolean) => {
    setPreferences((current) => current.map((p) => (p.eventType === eventType ? { ...p, enabled } : p)));
    try {
      await container.notifications.setPreference.execute(eventType, enabled);
    } catch (err) {
      setPreferences((current) => current.map((p) => (p.eventType === eventType ? { ...p, enabled: !enabled } : p)));
      setError(errorMessage(err, 'No se pudo guardar la preferencia.'));
    }
  }, []);

  /**
   * Responder una invitación de equipo desde su aviso. El aviso referencia el
   * equipo, así que se ubica la invitación pendiente del usuario en su detalle.
   */
  const respondInvitation = useCallback(async (notification: AppNotification, accept: boolean): Promise<string> => {
    if (!notification.referenceId) throw new Error('El aviso no indica la invitación.');
    setBusyId(notification.id);
    try {
      // Avisos actuales: referenceType TEAM_INVITATION y referenceId = id de la invitación.
      if (String(notification.referenceType).toUpperCase() === 'TEAM_INVITATION') {
        const team = accept
          ? await container.teams.acceptInvitation.execute(notification.referenceId)
          : await container.teams.rejectInvitation.execute(notification.referenceId);
        setRespondedIds(current => [...current, notification.id]);
        if (!notification.read) await markRead(notification.id);
        return accept ? `Te uniste al equipo ${team.name}.` : `Rechazaste la invitación a ${team.name}.`;
      }
      // Avisos antiguos: referenciaban el equipo; se ubica la invitación pendiente en su detalle.
      const team = await container.teams.getById.execute(notification.referenceId);
      const invitation = (team.invitations ?? []).find(
        (inv) => inv.invitedUserId === currentUserId && String(inv.status).toUpperCase() === 'PENDING',
      );
      if (!invitation) throw new Error('La invitación ya fue respondida o venció.');
      if (accept) await container.teams.acceptInvitation.execute(invitation.id);
      else await container.teams.rejectInvitation.execute(invitation.id);
      setRespondedIds(current => [...current, notification.id]);
      if (!notification.read) await markRead(notification.id);
      return accept ? `Te uniste al equipo ${team.name}.` : `Rechazaste la invitación a ${team.name}.`;
    } catch (err) {
      throw new Error(err instanceof Error && err.message ? err.message : 'No se pudo responder la invitación.');
    } finally {
      setBusyId(null);
    }
  }, [currentUserId, markRead]);

  return {
    tab, setTab, page, setPage, items, hasNext, totalElements, unreadCount,
    isLoading, error, clearError: () => setError(null), preferences, busyId, respondedIds,
    reload: () => load(), markRead, markAllRead, archive, togglePreference, respondInvitation,
  };
}
