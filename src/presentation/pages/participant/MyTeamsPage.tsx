import { useEffect, useState } from 'react';
import { History, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { SegmentedTabs } from '../../components/ui/SegmentedTabs';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { TeamTimelineModal } from '../../components/teams/TeamTimelineModal';
import { GroupingSuggestionsCard } from '../../components/teams/GroupingSuggestionsCard';
import { PublicProfileModal } from '../../components/profile/PublicProfileModal';
import { useMyTeams } from '../../hooks/teams/useMyTeams';

type Feedback = { type: 'success' | 'error'; message: string } | null;
const ROLE_LABEL: Record<string, string> = { OWNER: 'Líder', CO_OWNER: 'Co-líder', MEMBER: 'Integrante', MENTOR: 'Mentor', REVIEWER: 'Revisor', OBSERVER: 'Observador' };

// El backend rellena la descripción con un identificador técnico cuando el equipo nace de una postulación.
const showDescription = (value?: string | null) => Boolean(value && !/^Equipo de la postulaci[oó]n [0-9a-f-]{36}$/i.test(value));

// Mis equipos (S-10/S-11): integrantes, perfil público, línea de tiempo y sugerencias de agrupación.
export function MyTeamsPage() {
  const teams = useMyTeams();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const invite = async (ids: string[]) => {
    try {
      const count = await teams.invite(ids);
      setFeedback({ type: 'success', message: `${count} invitación(es) enviada(s). Les llegará una notificación.` });
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo invitar.' });
    }
  };

  const team = teams.selectedTeam;
  const activeMembers = teams.members.filter((m) => m.active);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Mis equipos', active: true }]} className="pb-20">
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}
      {teams.error && <FeedbackAlert type="error" message={teams.error} onDismiss={teams.clearError} />}

      {teams.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : teams.teams.length === 0 ? (
        <AdminEmptyState
          icon={<Users size={24} aria-hidden="true" />}
          title="Aún no perteneces a un equipo"
          description="Crea el equipo desde tu postulación en la convocatoria o acepta una invitación desde Notificaciones."
        />
      ) : (
        <>
          {teams.teams.length > 1 && (
            <div className="mb-[var(--space-4)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <SegmentedTabs ariaLabel="Elegir equipo" value={team?.id ?? ''} onChange={teams.selectTeam} options={teams.teams.map((t) => ({ value: t.id, label: t.name }))} />
            </div>
          )}
          <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-[minmax(0,1fr)_20rem]">
            <Card className="border border-[var(--border-default)] p-[var(--space-5)] shadow-[var(--shadow-card)] lg:self-start" data-testid="my-team">
              <header className="flex flex-wrap items-start justify-between gap-[var(--space-3)]">
                <div className="min-w-0">
                  <h2 className="break-words text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">{team?.name}</h2>
                  {showDescription(team?.description) && <p className="mt-1 text-[length:var(--text-sm)] text-[var(--text-secondary)]">{team?.description}</p>}
                </div>
                <div className="flex items-center gap-[var(--space-2)]">
                  <AdminStatusBadge status={team?.status ?? 'ACTIVE'} />
                  <Button variant="ghost" size="sm" onClick={() => setTimelineOpen(true)} className="min-h-10 gap-1.5 rounded-full border border-[var(--border-default)] px-[var(--space-4)] normal-case">
                    <History size={15} aria-hidden="true" /> Línea de tiempo
                  </Button>
                </div>
              </header>

              <h3 className="mt-[var(--space-6)] text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">Integrantes ({activeMembers.length})</h3>
              <ul className="mt-[var(--space-2)] flex flex-col divide-y divide-[var(--border-subtle)]">
                {teams.isLoadingTeam ? [0, 1, 2].map((i) => <li key={i} className="py-[var(--space-3)]"><Skeleton className="h-10 w-full" /></li>)
                  : activeMembers.map((member) => (
                    <li key={member.id}>
                      <button type="button" onClick={() => setProfileId(member.userId ?? member.user.id)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-sm)] py-[var(--space-2)] text-left transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent-500)]">
                        <span className="min-w-0">
                          <span className="block truncate text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{member.user.fullName}</span>
                          <span className="block truncate text-[length:var(--text-xs)] text-[var(--text-muted)]">{member.user.institutionalEmail}</span>
                        </span>
                        <span className="shrink-0 text-[length:var(--text-xs)] font-semibold text-[var(--text-secondary)]">{ROLE_LABEL[member.role] ?? member.role}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </Card>
            {teams.isOwner && (
              <aside className="lg:sticky lg:top-[var(--space-4)] lg:self-start">
                <GroupingSuggestionsCard suggestions={teams.suggestions} isLoading={teams.isLoadingTeam} isInviting={teams.isInviting} onInvite={invite} />
              </aside>
            )}
          </div>
        </>
      )}

      <TeamTimelineModal team={timelineOpen ? team : null} onOpenChange={setTimelineOpen} />
      <PublicProfileModal userId={profileId} onOpenChange={(open) => { if (!open) setProfileId(null); }} />
    </PageWrapper>
  );
}

export default MyTeamsPage;
