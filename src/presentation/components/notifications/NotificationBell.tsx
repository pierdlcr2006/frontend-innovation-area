import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { getUserProfile } from '@shared/roles';
import { cn } from '@shared/utils';
import { useNotificationFeed } from '../../hooks/notifications/useNotificationFeed';
import { NotificationItem } from './NotificationItem';
import { notificationTarget } from './notificationMeta';

// Campana del Topbar: últimos avisos reales, contador de no leídas y alertas en vivo (SSE).
export function NotificationBell() {
  const navigate = useNavigate();
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);
  const feed = useNotificationFeed();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (!open || !panelRef.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(panelRef.current,
      { opacity: 0, y: reduce ? 0 : -8, scale: reduce ? 1 : 0.98, transformOrigin: 'top right' },
      { opacity: 1, y: 0, scale: 1, duration: reduce ? 0.12 : 0.26, ease: 'expo.out' });
  }, { dependencies: [open] });

  // Pulso del contador cuando llega un aviso en vivo.
  useEffect(() => {
    if (!feed.liveNotification || !badgeRef.current) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(badgeRef.current, { scale: 1.6 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
    }
    feed.dismissLive();
  }, [feed]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openNotification = (id: string, eventType: string, referenceType?: string | null, referenceId?: string | null) => {
    if (eventType === 'TEAM_INVITATION' && profile !== 'admin') {
      setOpen(false);
      navigate('/notifications');
      return;
    }
    void feed.markRead(id);
    const target = notificationTarget(referenceType, referenceId, profile);
    setOpen(false);
    navigate(target ?? '/notifications');
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={feed.unreadCount > 0 ? `Notificaciones, ${feed.unreadCount} sin leer` : 'Notificaciones'}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="notification-bell"
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-500)]"
      >
        <Bell size={20} aria-hidden="true" />
        {feed.unreadCount > 0 && (
          <span
            ref={badgeRef}
            className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-[var(--sidebar-bg)] bg-[var(--color-danger)] px-1 text-[10px] font-bold tabular-nums leading-none text-[var(--text-inverse)]"
          >
            {feed.unreadCount > 9 ? '9+' : feed.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Notificaciones recientes"
            className="fixed inset-x-4 top-20 z-50 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-96 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-base)] shadow-[var(--shadow-elevated)]"
          >
            <header className="flex items-center justify-between gap-[var(--space-3)] border-b border-[var(--border-subtle)] px-[var(--space-5)] py-[var(--space-4)]">
              <div>
                <h2 className="text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">Notificaciones</h2>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  {feed.unreadCount > 0 ? `${feed.unreadCount} sin leer` : 'Estás al día'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void feed.markAllRead()}
                disabled={feed.unreadCount === 0}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] px-[var(--space-2)] text-[length:var(--text-xs)] font-semibold text-[var(--color-brand-600)] transition-colors hover:bg-[var(--surface-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={15} aria-hidden="true" /> Marcar todas
              </button>
            </header>

            <div className="max-h-[min(26rem,60vh)] divide-y divide-[var(--border-subtle)] overflow-y-auto custom-scrollbar-minimal">
              {feed.latest.length === 0 ? (
                <div className="flex flex-col items-center gap-[var(--space-2)] px-[var(--space-6)] py-[var(--space-10)] text-center">
                  <BellOff size={22} className="text-[var(--text-muted)]" aria-hidden="true" />
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">Sin avisos por ahora</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">Te avisaremos cuando cambie una postulación, te inviten a un equipo o recibas feedback.</p>
                </div>
              ) : (
                feed.latest.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    compact
                    notification={notification}
                    onOpen={() => openNotification(notification.id, notification.eventType, notification.referenceType, notification.referenceId)}
                  />
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => { setOpen(false); navigate('/notifications'); }}
              className={cn('w-full cursor-pointer border-t border-[var(--border-subtle)] py-[var(--space-3)] text-center text-[length:var(--text-xs)] font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)]')}
            >
              Ver centro de notificaciones
            </button>
          </div>
        </>
      )}
    </div>
  );
}
