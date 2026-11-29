import { useState } from 'react';
import { MfaSecurityCard } from '@presentation/components/profile/MfaSecurityCard';
import { container } from '@infrastructure/di/container';
import { NotificationPreferencesCard } from '@presentation/components/notifications/NotificationPreferencesCard';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';
import { SegmentedTabs } from '@presentation/components/ui/SegmentedTabs';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';

type SettingsTab = 'notifications' | 'security';
const loadPreferences = (signal: AbortSignal) => container.notifications.preferences.execute(signal);
const participantExclusions = new Set(['APPLICANT_ACCESS_REQUESTED', 'APPLICANT_ACCESS_DECIDED', 'APPLICATION_SUBMITTED', 'REFERRAL_STATUS']);

export function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>('notifications');

  return (
    <PageWrapper title="Configuración" breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Configuración', active: true }]}>
      <div className="w-full max-w-5xl space-y-5">
        <SegmentedTabs value={tab} onChange={setTab} appearance="underline" ariaLabel="Configuración" panelId="settings-panel"
          options={[{ value: 'notifications', label: 'Notificaciones' }, { value: 'security', label: 'Seguridad' }]}
          className="[&_[aria-selected=true]]:border-[var(--border-accent)] [&_[aria-selected=true]]:text-[var(--text-accent)]" />
        <div id="settings-panel" role="tabpanel" aria-labelledby={`settings-panel-${tab}`}>
          {tab === 'notifications' ? <SettingsNotifications /> : <MfaSecurityCard />}
        </div>
      </div>
    </PageWrapper>
  );
}

function SettingsNotifications() {
  const preferences = useStudentResource(loadPreferences);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState('');
  const rows = (preferences.data ?? []).filter(({ eventType }) => !participantExclusions.has(eventType))
    .map((row) => ({ ...row, enabled: saved[row.eventType] ?? row.enabled }));

  async function save(eventType: string, enabled: boolean) {
    if (pending) return;
    setPending(eventType);
    setError('');
    try {
      await container.notifications.setPreference.execute(eventType, enabled);
      setSaved((current) => ({ ...current, [eventType]: enabled }));
    } catch {
      setError('No se pudo guardar la preferencia. Intenta nuevamente.');
    } finally {
      setPending(undefined);
    }
  }

  if (preferences.loading) return <Loading message="Cargando preferencias…" />;
  if (preferences.failed) return <FeedbackAlert type="error" message="No se pudieron cargar tus preferencias." />;
  if (!rows.length) return <p>No hay preferencias disponibles.</p>;

  return (
    <div className="space-y-3">
      {error && <FeedbackAlert type="error" message={error} />}
      <NotificationPreferencesCard preferences={rows} disabled={Boolean(pending)}
        onToggle={(type, enabled) => void save(type, enabled)} />
    </div>
  );
}
