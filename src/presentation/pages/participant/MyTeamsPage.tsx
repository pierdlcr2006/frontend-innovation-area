import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { CreateStudentTeamModal } from '@presentation/components/teams/CreateStudentTeamModal';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { History, Users, UserPlus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@presentation/components/ui/Select';
import { Avatar } from '@presentation/components/ui/Avatar';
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
  const [params] = useSearchParams();
  const targetTeamId = params.get('equipo');
  const { state } = useLocation();
  const navigate = useNavigate();
  const canCreate = useAuthStore((store) => {
    const user = store.session?.user;
    return Boolean(user?.roles.includes('STUDENT') && user.permissions.includes('TEAM_CREATE'));
  });
  const [createOpen, setCreateOpen] = useState(false);
  const teams = useMyTeams(targetTeamId);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const invite = async (ids: string[], email?: string) => {
    try {
      const count = await teams.invite(ids, email);
      if (!count) return false;
      setFeedback({ type: 'success', message: email
        ? 'Invitación creada. Se solicitó el aviso al correo institucional.'
        : count === 1 ? 'Se envió una invitación.' : `Se enviaron ${count} invitaciones.` });
      return true;
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'No se pudo invitar.' });
      return false;
    }
  };

  const team = teams.selectedTeam;
  const activeMembers = teams.members.filter((m) => m.active);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Mis equipos', active: true }]} className="pb-20">
      {state?.teamCreated === true && targetTeamId === team?.id && teams.isOwner && (
        <FeedbackAlert type="success" message="Tu equipo está listo. Invita por correo institucional o elige compañeros sugeridos." />
      )}
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}
      {teams.error && <FeedbackAlert type="error" message={teams.error} onDismiss={teams.clearError} />}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        {teams.teams.length > 0 && (
          <Select value={team?.id ?? ''} onValueChange={teams.selectTeam} disabled={teams.isInviting}>
            <SelectTrigger aria-label="Elegir equipo" className="min-w-0 sm:max-w-md"><SelectValue placeholder="Elegir equipo" /></SelectTrigger>
            <SelectContent>{teams.teams.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
          </Select>
        )}
        {canCreate && <Button type="button" variant="navy" className="mentor-raised-action mentor-raised-action--navy ml-auto normal-case"
          onClick={() => setCreateOpen(true)}><UserPlus size={17} aria-hidden="true" /> Crear equipo</Button>}
      </div>
      {createOpen && <CreateStudentTeamModal onClose={() => setCreateOpen(false)} onCreated={(id) => {
        setCreateOpen(false);
        navigate(`/my-teams?equipo=${encodeURIComponent(id)}`, { state: { teamCreated: true } });
      }} />}

      {teams.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : teams.teams.length === 0 ? (
        <AdminEmptyState
          icon={<Users size={24} aria-hidden="true" />}
          title="Aún no perteneces a un equipo"
          description="Crea un equipo desde aquí o acepta una invitación en Notificaciones."
        />
      ) : (
        <>
          <Card className="mb-3 border border-[var(--border-default)] p-[var(--space-5)]" data-testid="my-team">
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

          </Card>
          <div className={teams.isOwner ? 'grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]' : 'grid'}>
            <Card className="min-w-0 self-start border border-[var(--border-default)] p-[var(--space-5)]">
              <h3 className="text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">Integrantes ({activeMembers.length})</h3>
              <div className="mt-3 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)]">
                <div className="flex justify-between bg-[var(--surface-subtle)] px-3 py-2 text-xs font-semibold">
                  <span>Integrante</span><span>Rol</span>
                </div>
              <ul className="flex flex-col divide-y divide-[var(--border-subtle)]">
                {teams.isLoadingTeam ? [0, 1, 2].map((i) => <li key={i} className="py-[var(--space-3)]"><Skeleton className="h-10 w-full" /></li>)
                  : activeMembers.map((member) => (
                    <li key={member.id} className="px-3">
                      <button type="button" onClick={() => setProfileId(member.userId ?? member.user.id)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-sm)] py-[var(--space-2)] text-left transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent-500)]">
                        <span className="flex min-w-0 items-center gap-3">
                          <Avatar size="sm" aria-hidden="true" fallback={member.user.fullName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('')} />
                          <span className="min-w-0">
                          <span className="block truncate text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{member.user.fullName}</span>
                          <span className="block truncate text-[length:var(--text-xs)] text-[var(--text-muted)]">{member.user.institutionalEmail}</span>
                          </span>
                        </span>
                        <span className="shrink-0 text-[length:var(--text-xs)] font-semibold text-[var(--text-secondary)]">{ROLE_LABEL[member.role] ?? member.role}</span>
                      </button>
                    </li>
                  ))}
              </ul>
              </div>
            </Card>
            {teams.isOwner && (
              <aside className="min-w-0 self-start">
                <GroupingSuggestionsCard key={team?.id} suggestions={teams.suggestions} isLoading={teams.isLoadingTeam} isInviting={teams.isInviting} onInvite={invite} onInviteEmail={(email) => invite([], email)} />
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
