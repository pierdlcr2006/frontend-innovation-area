import type { ReactNode } from 'react';
import { cn } from '@shared/utils';
import type { AppNotification } from '@domain';
import { APPLICATION_STATUS_OPTIONS } from '../admin/AdminStatusBadge';
import { notificationMeta, relativeTime } from './notificationMeta';

interface NotificationItemProps {
  notification: AppNotification;
  compact?: boolean;
  onOpen?: () => void;
  actions?: ReactNode;
}

// Fila de aviso compartida entre la campana del Topbar y el centro de notificaciones.
// El backend manda el código interno del estado ("cambió a OBSERVED"); se muestra la etiqueta en español.
const STATUS_LABELS = new Map(APPLICATION_STATUS_OPTIONS.map((o) => [o.value, o.label.toLowerCase()]));
const translateStatusCodes = (text: string) => text.replace(/\b[A-Z]{3,}(?:_[A-Z]+)*\b/g, (code) => STATUS_LABELS.get(code) ?? code);

export function NotificationItem({ notification, compact = false, onOpen, actions }: NotificationItemProps) {
  const meta = notificationMeta(notification.eventType);
  const unread = !notification.read && !notification.archived;

  return (
    <article
      className={cn(
        'group relative flex gap-[var(--space-3)] transition-colors',
        compact ? 'px-[var(--space-5)] py-[var(--space-3)]' : 'px-[var(--space-5)] py-[var(--space-4)]',
        unread ? 'bg-[var(--color-brand-50)]' : 'bg-[var(--surface-base)]',
        onOpen && 'cursor-pointer hover:bg-[var(--surface-subtle)]',
      )}
      onClick={onOpen}
    >
      <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]', meta.tone)}>
        {meta.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-[var(--space-2)]">
          <h3 className={cn('text-[length:var(--text-sm)] leading-snug text-[var(--text-primary)]', unread ? 'font-bold' : 'font-medium')}>
            {notification.title}
          </h3>
          <time dateTime={notification.createdAt} className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--text-muted)]">
            {relativeTime(notification.createdAt)}
          </time>
        </div>
        <p className={cn('mt-0.5 break-words text-[length:var(--text-xs)] leading-relaxed text-[var(--text-secondary)]', compact && 'line-clamp-2')}>
          {translateStatusCodes(notification.body)}
        </p>
        {!compact && (
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{meta.label}</p>
        )}
        {actions && <div className="mt-[var(--space-3)] flex flex-wrap items-center gap-[var(--space-2)]" onClick={(e) => e.stopPropagation()}>{actions}</div>}
      </div>
      {unread && <span className="absolute right-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[var(--color-accent-500)]" aria-label="No leída" />}
    </article>
  );
}
