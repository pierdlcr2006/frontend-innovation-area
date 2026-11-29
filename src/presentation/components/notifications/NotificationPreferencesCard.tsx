import { Card } from '../ui/Card';
import { Switch } from '../ui/Switch';
import { Skeleton } from '../ui/Skeleton';
import type { NotificationPreference } from '@domain';
import { NOTIFICATION_PREFERENCE_COPY, notificationMeta } from './notificationMeta';

interface NotificationPreferencesCardProps {
  preferences: NotificationPreference[];
  disabled?: boolean;
  onToggle: (eventType: string, enabled: boolean) => void;
}

// Preferencias por tipo de evento (SCRUM-108): qué avisos recibe el usuario.
export function NotificationPreferencesCard({ preferences, onToggle, disabled }: NotificationPreferencesCardProps) {
  return (
    <Card className="border border-[var(--border-default)] p-[var(--space-5)] shadow-[var(--shadow-card)]">
      <h2 className="text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">Qué quiero recibir</h2>
      <p className="mt-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">Los avisos desactivados no se registran en tu centro ni llegan en vivo.</p>
      <ul className="mt-[var(--space-4)] flex flex-col divide-y divide-[var(--border-subtle)]">
        {preferences.length === 0
          ? [0, 1, 2].map((i) => <li key={i} className="py-[var(--space-3)]"><Skeleton className="h-10 w-full" /></li>)
          : preferences.map((pref) => {
            const copy = NOTIFICATION_PREFERENCE_COPY[pref.eventType] ?? { title: pref.eventType, description: '' };
            const meta = notificationMeta(pref.eventType);
            const id = `pref-${pref.eventType}`;
            return (
              <li key={pref.eventType} className="flex items-center gap-[var(--space-3)] py-[var(--space-3)]">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] ${meta.tone}`}>{meta.icon}</span>
                <div className="min-w-0 flex-1">
                  <span id={`${id}-label`} className="block text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{copy.title}</span>
                  <span className="block text-[length:var(--text-xs)] text-[var(--text-muted)]">{copy.description}</span>
                </div>
                <Switch disabled={disabled} id={id} labelledBy={`${id}-label`} checked={pref.enabled} onChange={(enabled) => onToggle(pref.eventType, enabled)} />
              </li>
            );
          })}
      </ul>
    </Card>
  );
}
