import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowRightLeft, LayoutGrid, Megaphone, MessageSquare } from 'lucide-react';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Card } from '@presentation/components/ui/Card';
import { Badge } from '@presentation/components/ui/Badge';
import { Button } from '@presentation/components/ui/Button';
import { ProgressBar } from '@presentation/components/ui/ProgressBar';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';
import { EventCoverImage } from '@presentation/components/events/EventCoverImage';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { ApplicationStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { notificationMeta, notificationTarget } from '@presentation/components/notifications/notificationMeta';
import { useStudentProjects, useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { container } from '@infrastructure/di/container';

const loadApplications = (signal: AbortSignal) => container.applications.listMine.execute(signal);
const loadActivity = (signal: AbortSignal) => container.notifications.list.execute({ size: 4, page: 0 }, signal);
const formatDate = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const activityDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });
const inactiveStatuses = new Set(['REJECTED', 'ARCHIVED', 'COMPLETED']);
const applicationPriority = ['OBSERVED', 'CONVERTED_TO_PROJECT', 'ACCEPTED', 'DRAFT', 'UNDER_REVIEW', 'PRE_SELECTED', 'SUBMITTED'];

const loadCalls = async (signal: AbortSignal) => {
  const page = await container.events.searchPublicEditions.execute({ size: 8, sort: 'endDate,asc' }, signal);
  const entries = await Promise.all(page.content.map(async (edition) => {
    if (edition.event.type !== 'PITCH_COMPETITION') return { edition, deadline: edition.endDate, actual: true };
    try {
      const requirements = await container.applications.getRequirements.execute(edition.id, { originType: 'OPEN_CALL' }, signal);
      return { edition, deadline: requirements.callEndDate ?? edition.endDate, actual: Boolean(requirements.callEndDate), callId: requirements.callId };
    } catch {
      return { edition, deadline: edition.endDate, actual: false };
    }
  }));
  return entries.sort((left, right) => left.deadline.localeCompare(right.deadline));
};

const actionClass = 'inline-flex items-center gap-2 font-semibold underline underline-offset-4';

export function ParticipantDashboard() {
  const projects = useStudentProjects();
  const apps = useStudentResource(loadApplications);
  const calls = useStudentResource(loadCalls);
  const activity = useStudentResource(loadActivity);
  const [selectedId, setSelectedId] = useState<string>();
  const activeProjects = projects.data?.content.filter(({ status }) => !inactiveStatuses.has(status)) ?? [];
  const project = activeProjects.find(({ id }) => id === selectedId) ?? activeProjects[0];
  const loadProject = useMemo(() => project?.id
    ? (signal: AbortSignal) => container.projects.getById.execute(project.id, signal)
    : undefined, [project?.id]);
  const detail = useStudentResource(loadProject);
  const app = apps.data && [...apps.data].filter(({ status }) => applicationPriority.includes(status)).sort((a, b) =>
    applicationPriority.indexOf(a.status) - applicationPriority.indexOf(b.status)
    || (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))[0];
  const loadConverted = useMemo(() => !project && app?.status === 'CONVERTED_TO_PROJECT'
    ? async (signal: AbortSignal) => {
      const id = await container.applications.getConvertedProject.execute(app.id);
      return container.projects.getById.execute(id, signal);
    } : undefined, [app?.id, app?.status, project?.id]);
  const converted = useStudentResource(loadConverted);
  const stages = detail.data?.stages ?? [];
  const next = [...stages].sort((a, b) => a.orderIndex - b.orderIndex).find(({ completed }) => !completed);
  const progress = stages.length ? Math.round(stages.filter(({ completed }) => completed).length / stages.length * 100) : null;
  const mentor = detail.data?.members.find((member) => member.active && member.role === 'MENTOR');

  return (
    <PageWrapper className="space-y-10 pb-12">
      <section aria-labelledby="student-work" className="space-y-4">
        <div className="flex items-center gap-3">
          <h2 id="student-work" className="text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">
            {project ? 'Proyecto activo' : 'Tu trabajo'}
          </h2>
          {activeProjects.length > 1 && project && (
            <Button variant="navy" size="sm" aria-label="Cambiar proyecto" onClick={() => {
              const index = activeProjects.findIndex(({ id }) => id === project.id);
              setSelectedId(activeProjects[(index + 1) % activeProjects.length]?.id);
            }}><ArrowRightLeft size={16} aria-hidden="true" /> Cambiar proyecto</Button>
          )}
        </div>
        {projects.loading ? <Loading message="Cargando proyectos…" /> : project ? (
          <Card className="relative isolate flex min-h-[300px] flex-col justify-between gap-6 overflow-hidden bg-[var(--color-brand-500)] text-[var(--text-inverse)] sm:p-8">
            <ProjectCover project={project} className="absolute inset-0 -z-20 size-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[var(--color-brand-900)]/65 via-[var(--color-brand-900)]/20 to-[var(--color-brand-900)]/85 sm:bg-gradient-to-r sm:from-[var(--color-brand-900)]/80 sm:via-[var(--color-brand-900)]/30 sm:to-[var(--color-brand-900)]/45" />
            <div>
              <h1 className="break-words text-2xl font-extrabold tracking-tight sm:text-3xl">{project.name}</h1>
              <p className="mt-2 text-sm">{next ? `Siguiente hito · ${next.name}` : stages.length ? 'Todos los hitos completados' : detail.loading ? 'Cargando cronograma…' : 'Sin hitos registrados'}</p>
            </div>
            {progress !== null && <div>
              <p className="mb-2 text-sm font-semibold">Hitos completados · {progress}%</p>
              <ProgressBar value={progress} height="sm" />
            </div>}
            {detail.failed && <p className="text-sm">No se pudo cargar el avance del proyecto.</p>}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/20 pt-4 text-sm [text-shadow:0_1px_4px_var(--color-brand-900)]">
              {detail.data && <span>{mentor?.fullName ? `Asesor · ${mentor.fullName}` : mentor ? 'Asesor asignado' : 'Sin asesor asignado'}</span>}
              <Link to={`/projects/${project.id}`} className={actionClass}>Ver proyecto <ArrowRight size={16} /></Link>
            </div>
          </Card>
        ) : <>
          {projects.failed && <FeedbackAlert type="error" message="No se pudieron cargar tus proyectos." />}
          {apps.loading ? <Loading message="Cargando postulaciones…" /> : apps.failed
            ? <FeedbackAlert type="error" message="No se pudieron cargar tus postulaciones." />
            : app ? (
              <Card className="space-y-3 border border-[var(--border-default)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="break-words text-xl font-bold">{app.title}</h3><ApplicationStatusBadge status={app.status} />
                </div>
                {app.status === 'ACCEPTED' && <p className="text-sm text-[var(--text-secondary)]">Aceptada. Pendiente de formalización como proyecto.</p>}
                {app.status === 'CONVERTED_TO_PROJECT' && converted.failed && <p className="text-sm text-[var(--text-secondary)]">El proyecto vinculado aún no está disponible en tu cuenta.</p>}
                {converted.data ? <Link className={actionClass} to={`/projects/${converted.data.id}`}>Ver proyecto <ArrowRight size={16} /></Link>
                  : <Link className={actionClass} to={`/postulaciones?${new URLSearchParams({ applicationId: app.id, ...(app.status === 'OBSERVED' ? { action: 'correct' } : {}) })}`}>
                    {app.status === 'OBSERVED' ? 'Corregir postulación' : 'Ver postulación'} <ArrowRight size={16} />
                  </Link>}
              </Card>
            ) : (
              <Card className="space-y-2 border border-[var(--border-default)]">
                <h3 className="font-bold">Aún no tienes un proyecto activo</h3>
                <Link className={actionClass} to="/convocatorias">Explorar convocatorias <ArrowRight size={16} /></Link>
              </Card>
            )}
        </>}
      </section>

      <section aria-labelledby="student-calls" className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="student-calls" className="flex items-center gap-2 text-lg font-bold"><LayoutGrid size={20} /> Próximas convocatorias</h2>
          <Link className={actionClass} to="/convocatorias">Ver catálogo <ArrowRight size={16} /></Link>
        </header>
        {calls.loading && <Loading message="Cargando convocatorias…" />}
        {calls.failed && <FeedbackAlert type="error" message="No se pudieron cargar las convocatorias." />}
        {calls.data?.length === 0 && <Card>No hay convocatorias abiertas por ahora.</Card>}
        {Boolean(calls.data?.length) && <div className="flex snap-x gap-4 overflow-x-auto pb-3">
          {calls.data?.map(({ edition, deadline, actual, callId }) => (
            <Link key={edition.id} to={`/convocatorias/${edition.id}`} state={{ edition }}
              className="relative isolate flex min-h-64 w-60 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-brand-500)] p-5 text-[var(--text-inverse)] sm:w-72">
              <EventCoverImage editionId={edition.id} callId={callId} className="absolute inset-0 -z-20 size-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--color-brand-900)]/95 via-[var(--color-brand-900)]/40 to-[var(--color-brand-900)]/10" />
              <Megaphone size={20} className="absolute right-4 top-4" aria-hidden="true" />
              <p className="mb-1 text-xs font-bold text-[var(--color-accent-400)]">{edition.event.name}</p>
              <h3 className="break-words text-xl font-bold">{edition.name}</h3>
              <Badge variant="neutral" className="mt-3 self-start">{actual ? 'Cierre' : 'Fin de edición'} · {formatDate.format(new Date(deadline))}</Badge>
            </Link>
          ))}
        </div>}
      </section>

      <section aria-labelledby="student-activity" className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="student-activity" className="flex items-center gap-2 text-lg font-bold"><MessageSquare size={20} /> Actividad reciente</h2>
          <Link className={actionClass} to="/notifications">Ver todo <ArrowRight size={16} /></Link>
        </header>
        {activity.loading && <Loading message="Cargando actividad…" />}
        {activity.failed && <FeedbackAlert type="error" message="No se pudo cargar tu actividad." />}
        {activity.data?.content.length === 0 && <Card>Aún no tienes avisos recientes.</Card>}
        {activity.data?.content.map((notice) => {
          const meta = notificationMeta(notice.eventType);
          const target = notificationTarget(notice.referenceType, notice.referenceId, 'participant') ?? '/notifications';
          return <Link to={target} key={notice.id} className="block">
            <Card className="flex min-w-0 items-start gap-4 border border-[var(--border-subtle)]">
              <span className={`rounded-[var(--radius-sm)] p-2 ${meta.tone}`}>{meta.icon}</span>
              <div className="min-w-0 break-words">
                <h3 className="font-bold">{notice.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{notice.body}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{activityDate.format(new Date(notice.createdAt))}</p>
              </div>
            </Card>
          </Link>;
        })}
      </section>
    </PageWrapper>
  );
}
