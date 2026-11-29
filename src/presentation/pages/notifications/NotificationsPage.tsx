import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, BellOff, Check, CheckCheck, ChevronLeft, ChevronRight, Inbox, MailOpen, X } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { SegmentedTabs } from '../../components/ui/SegmentedTabs';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { NotificationItem } from '../../components/notifications/NotificationItem';
import { NotificationPreferencesCard } from '../../components/notifications/NotificationPreferencesCard';
import { notificationTarget } from '../../components/notifications/notificationMeta';
import { useNotificationCenter, type NotificationTab } from '../../hooks/notifications/useNotificationCenter';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { getParticipantScope, getUserProfile, isPlatformAdmin } from '@shared/roles';
import type { AppNotification } from '@domain';

type Feedback = { type: 'success' | 'error'; message: string } | null;

const EMPTY_COPY: Record<NotificationTab, { title: string; description: string }> = {
  all: { title: 'Tu bandeja está vacía', description: 'Aquí verás los cambios de tus postulaciones, invitaciones a equipos y el feedback de mentores.' },
  unread: { title: 'No tienes avisos sin leer', description: 'Todo lo que llegó ya fue revisado.' },
  archived: { title: 'Sin avisos archivados', description: 'Los avisos que archives quedan aquí como historial.' },
};

// Centro de notificaciones (S-15): bandeja, no leídas, historial y preferencias.
export function NotificationsPage() {
  const navigate = useNavigate();
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);
  const isAdmin = profile === 'admin';
  const center = useNotificationCenter();
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const respond = async (notification: AppNotification, accept: boolean) => {
    try {
      setFeedback({ type: 'success', message: await center.respondInvitation(notification, accept) });
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo responder la invitación.' });
    }
  };

  const open = (notification: AppNotification) => {
    if (notification.eventType === 'TEAM_INVITATION' && !isAdmin) return;
    if (!notification.read && !notification.archived) void center.markRead(notification.id);
    const target = notificationTarget(notification.referenceType, notification.referenceId, profile);
    if (target) navigate(target);
  };

  const renderActions = (notification: AppNotification) => {
    if (center.tab === 'archived') return null;
    const isInvitation = notification.eventType === 'TEAM_INVITATION' && !isAdmin;
    const busy = center.busyId === notification.id;
    return (
      <>
        {isInvitation && !center.respondedIds.includes(notification.id) && (
          <>
            <Button size="sm" variant="navy" disabled={busy} onClick={() => void respond(notification, true)} className="min-h-9 gap-1.5 rounded-full px-[var(--space-4)] normal-case">
              <Check size={14} aria-hidden="true" /> {busy ? 'Procesando…' : 'Aceptar invitación'}
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => void respond(notification, false)} className="min-h-9 gap-1.5 rounded-full border border-[var(--border-default)] px-[var(--space-4)] normal-case">
              <X size={14} aria-hidden="true" /> Rechazar
            </Button>
          </>
        )}
        {!notification.read && !isInvitation && (
          <Button size="sm" variant="ghost" onClick={() => void center.markRead(notification.id)} className="min-h-9 gap-1.5 rounded-full px-[var(--space-3)] normal-case text-[var(--text-secondary)]">
            <MailOpen size={14} aria-hidden="true" /> Marcar como leída
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => void center.archive(notification.id)} className="min-h-9 gap-1.5 rounded-full px-[var(--space-3)] normal-case text-[var(--text-secondary)]">
          <Archive size={14} aria-hidden="true" /> Archivar
        </Button>
      </>
    );
  };

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Notificaciones', active: true }]} className="pb-20">
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}
      {center.error && <FeedbackAlert type="error" message={center.error} onDismiss={center.clearError} />}

      <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Bandeja de notificaciones" className="min-w-0">
          <div className="mb-[var(--space-4)] flex flex-wrap items-center justify-between gap-[var(--space-3)]">
            <SegmentedTabs<NotificationTab>
              ariaLabel="Filtrar notificaciones"
              value={center.tab}
              onChange={center.setTab}
              options={[
                { value: 'all', label: 'Bandeja', icon: <Inbox size={15} aria-hidden="true" /> },
                { value: 'unread', label: 'No leídas', count: center.unreadCount },
                { value: 'archived', label: 'Historial', icon: <Archive size={15} aria-hidden="true" /> },
              ]}
            />
            {center.tab !== 'archived' && (
              <Button variant="ghost" size="sm" onClick={() => void center.markAllRead()} disabled={center.unreadCount === 0} className="min-h-10 gap-1.5 rounded-full border border-[var(--border-default)] px-[var(--space-4)] normal-case disabled:cursor-not-allowed disabled:opacity-50">
                <CheckCheck size={15} aria-hidden="true" /> Marcar todas como leídas
              </Button>
            )}
          </div>

          {center.isLoading ? (
            <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden border border-[var(--border-default)] p-0">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex gap-[var(--space-3)] px-[var(--space-5)] py-[var(--space-4)]">
                  <Skeleton className="h-9 w-9" />
                  <div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-5/6" /></div>
                </div>
              ))}
            </Card>
          ) : center.items.length === 0 ? (
            <AdminEmptyState
              icon={center.tab === 'archived' ? <Archive size={24} aria-hidden="true" /> : <BellOff size={24} aria-hidden="true" />}
              title={EMPTY_COPY[center.tab].title}
              description={EMPTY_COPY[center.tab].description}
            />
          ) : (
            <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden border border-[var(--border-default)] p-0" data-testid="notification-list">
              {center.items.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onOpen={notification.eventType === 'TEAM_INVITATION' && !isAdmin ? undefined : () => open(notification)}
                  actions={renderActions(notification)}
                />
              ))}
            </Card>
          )}

          {!center.isLoading && (center.page > 0 || center.hasNext) && (
            <div className="mt-[var(--space-4)] flex items-center justify-between gap-[var(--space-3)]">
              <p className="text-[length:var(--text-xs)] font-semibold tabular-nums text-[var(--text-muted)]">
                Página {center.page + 1} · {center.totalElements} avisos
              </p>
              <div className="flex gap-[var(--space-2)]">
                <Button variant="ghost" size="sm" disabled={center.page === 0} onClick={() => center.setPage((p) => Math.max(0, p - 1))} className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:opacity-50">
                  <ChevronLeft size={14} aria-hidden="true" /> Anterior
                </Button>
                <Button variant="ghost" size="sm" disabled={!center.hasNext} onClick={() => center.setPage((p) => p + 1)} className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:opacity-50">
                  Siguiente <ChevronRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-[var(--space-4)] lg:self-start">
          <NotificationPreferencesCard preferences={center.preferences.filter(({ eventType }) => {
            if (eventType === 'APPLICANT_ACCESS_REQUESTED') return isPlatformAdmin(roles);
            if (eventType === 'APPLICANT_ACCESS_DECIDED') return profile === 'participant' && getParticipantScope(roles) !== 'student';
            if (eventType === 'APPLICATION_SUBMITTED') return profile === 'admin';
            if (eventType === 'REFERRAL_STATUS') return profile === 'teacher';
            return true;
          })} onToggle={(type, enabled) => void center.togglePreference(type, enabled)} />
        </aside>
      </div>
    </PageWrapper>
  );
}

export default NotificationsPage;
