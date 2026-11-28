import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, CalendarDays, List, Plus, Search } from 'lucide-react';
import { isMobile } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { MentorSession, MentorSessionRow } from '@domain';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { AdminDataTable, AdminDataTableFooter, type AdminDataTableColumn } from '@presentation/components/admin/AdminTable';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { MentorSessionStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { ScheduleSessionModal } from '@presentation/components/teacher/ScheduleSessionModal';
import { SessionMinutesForm } from '@presentation/components/teacher/SessionMinutesForm';
import { MentorSessionDetails } from '@presentation/components/teacher/MentorSessionDetails';
import { MentorSessionCalendar } from '@presentation/components/teacher/MentorSessionCalendar';
import { addSessionDays, currentSessionWeek, sessionDateStart, sessionTime } from '@presentation/components/teacher/teacherFormat';
import { Badge } from '@presentation/components/ui/Badge';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { SegmentedTabs } from '@presentation/components/ui/SegmentedTabs';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { useMentorSessions } from '@presentation/hooks/teacher/useMentorSessions';
import { useMentorSessionPage, useMentorSessionWeek } from '@presentation/hooks/teacher/useMentorSessionViews';
import { useMentorProjects } from '@presentation/hooks/teacher/useMentorOverview';
import { readTeacherRecordId, useFocusTeacherRecord } from '@presentation/hooks/teacher/useTeacherRecordLink';

const labels = { ONLINE: 'Virtual', IN_PERSON: 'Presencial', HYBRID: 'Híbrida' } as Record<string, string>;
const statusOptions = [
  { value: 'ALL', label: 'Todos los estados' },
  { value: 'SCHEDULED', label: 'Programada' },
  { value: 'TO_CLOSE', label: 'Por cerrar' },
  { value: 'MISSING_MINUTES', label: 'Pendiente de acta' },
  { value: 'DONE', label: 'Cerrada' },
  { value: 'CANCELLED', label: 'Cancelada' },
];
const action = 'mentor-raised-action mentor-raised-action--navy min-h-11 normal-case tracking-normal';
const rowAction = 'h-11 w-36 max-w-full px-2 text-xs normal-case tracking-normal';
const field = 'rounded-[var(--radius-md)] [border:1px_solid_var(--border-default)] [box-shadow:none]! focus-visible:[outline:2px_solid_var(--border-brand)]';
const dateFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Lima' });

function needsClosing(session: MentorSession) {
  const end = session.endsAt ? Date.parse(session.endsAt) : Date.parse(session.startsAt) + session.durationMinutes * 60_000;
  return session.status === 'SCHEDULED' && end <= Date.now();
}

function SessionStatus({ session }: { session: MentorSession }) {
  if (needsClosing(session)) return <Badge variant="warning">Por cerrar</Badge>;
  if (session.status === 'DONE' && !session.attendeeNotes && !session.minutesDocumentId) return <Badge variant="info">Pendiente de acta</Badge>;
  if (session.status === 'DONE') return <Badge variant="success">Cerrada</Badge>;
  return <MentorSessionStatusBadge status={session.status} />;
}

export function TeacherSessionsPage() {
  const sessions = useMentorSessions({}, false);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const minutesId = readTeacherRecordId(params, 'acta');
  const linkedId = readTeacherRecordId(params, 'sessionId');
  const [view, setView] = useState<'list' | 'week'>('list');
  const [week, setWeek] = useState(currentSessionWeek);
  const [revision, setRevision] = useState(0);
  const minutes = useMentorSessionPage({ containing: minutesId ?? undefined, page: 0, size: 1 }, revision, Boolean(minutesId));
  const closing = minutes.data?.content.find(({ session }) => session.id === minutesId);
  const [draft, setDraft] = useState({ q: '', status: 'ALL', from: '', to: '' });
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const invalidRange = Boolean(draft.from && draft.to && draft.from > draft.to);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(draft.q.trim());
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draft.q]);
  const [pickingSlot, setPickingSlot] = useState(false);
  const [selected, setSelected] = useState<MentorSessionRow | null>(null);
  const compact = useMediaQuery({ maxWidth: 1099 });
  const list = useMentorSessionPage({
    page, size: 10, containing: linkedId ?? undefined, q: query || undefined,
    status: draft.status === 'ALL' ? undefined : draft.status,
    from: draft.from ? sessionDateStart(draft.from) : undefined,
    to: draft.to ? sessionDateStart(addSessionDays(draft.to, 1)) : undefined,
  }, revision, view === 'list' && !invalidRange);
  const schedule = useMentorSessionWeek({
    from: sessionDateStart(week), to: sessionDateStart(addSessionDays(week, 7)),
  }, revision, view === 'week');
  const rows = list.data?.content ?? [];
  const linkedSession = rows.some(({ session }) => session.id === linkedId);
  useFocusTeacherRecord(view === 'list' && linkedSession ? `mentor-session-${linkedId}` : null);
  const { projects } = useMentorProjects();
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<MentorSession | null>(null);
  const names = useMemo(() => new Map(projects.map((p) => [p.projectId, p.projectName])), [projects]);

  const run = async (action: () => Promise<unknown>, ok: string) => {
    try {
      await action();
      setRevision((current) => current + 1);
      setFeedback({ type: 'success', message: ok });
      return true;
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Ocurrió un error.' });
      return false;
    }
  };

  const clearLink = () => {
    if (!linkedId) return;
    const next = new URLSearchParams(params);
    next.delete('sessionId');
    setParams(next, { replace: true });
  };

  const changeFilters = (next: Partial<typeof draft>) => {
    clearLink();
    setDraft((current) => ({ ...current, ...next }));
    if (!('q' in next)) setPage(0);
  };

  const issue = (view === 'list' ? list.error : schedule.error)
    ?? (view === 'list' && !list.isLoading && linkedId && !linkedSession ? 'Esa sesión ya no está disponible.' : null);
  const alert = feedback ?? (issue ? { type: 'error' as const, message: issue } : null);
  const name = (session: MentorSession) => names.get(session.projectId) ?? 'Proyecto';

  const returnFromMinutes = () => {
    if (location.state?.fromSessions === true) {
      void navigate(-1);
      return;
    }
    const next = new URLSearchParams(params);
    next.delete('acta');
    setParams(next, { replace: true });
  };

  const actions = ({ session, projectName }: MentorSessionRow) => (
    <div className="flex flex-wrap gap-2">
      {needsClosing(session) && (
        <Button size="sm" variant="navy" className={`${rowAction} mentor-raised-action mentor-raised-action--navy`} disabled={sessions.isSaving}
          onClick={() => {
            setCloseError(null);
            const next = new URLSearchParams(params);
            next.set('acta', session.id);
            setParams(next, { state: { fromSessions: true } });
          }}>Cerrar con acta</Button>
      )}
      {session.status === 'DONE' && !session.attendeeNotes && !session.minutesDocumentId && (
        <Button size="sm" variant="navy" className={`${rowAction} mentor-raised-action mentor-raised-action--blue`} disabled={sessions.isSaving}
          onClick={() => { uploadTarget.current = session; fileInput.current?.click(); }}>Subir acta</Button>
      )}
      <Button size="sm" variant="navy" className={`${rowAction} mentor-raised-action ${session.status === 'DONE' ? 'mentor-raised-action--teal' : 'mentor-raised-action--slate'}`}
        onClick={() => setSelected({ session, projectName })}>{session.status === 'DONE' ? 'Ver acta' : 'Ver detalle'}</Button>
    </div>
  );

  const dateCell = (session: MentorSession) => (
    <time dateTime={session.startsAt} className="block">
      <span className="font-semibold">{dateFormat.format(new Date(session.startsAt))}</span>
      <span className="block text-xs text-[var(--text-secondary)]">{sessionTime(session)} · {session.durationMinutes} min</span>
    </time>
  );

  const columns: AdminDataTableColumn<MentorSessionRow>[] = [
    { key: 'date', header: 'Fecha y hora', render: ({ session }) => dateCell(session) },
    { key: 'project', header: 'Proyecto', render: ({ projectName, session }) => (
      <span id={`mentor-session-${session.id}`} tabIndex={session.id === linkedId ? -1 : undefined} className="break-words font-semibold">{projectName}</span>
    ) },
    { key: 'topic', header: 'Tema', render: ({ session }) => <span className="break-words">{session.agenda}</span> },
    { key: 'mode', header: 'Modalidad', render: ({ session }) => labels[session.modality] ?? session.modality },
    { key: 'status', header: 'Estado', render: ({ session }) => <SessionStatus session={session} /> },
    { key: 'actions', header: 'Acciones', render: actions },
  ];

  if (minutesId) {
    return (
      <PageWrapper animateEntrance={false} className="min-h-full bg-[var(--sidebar-bg)]"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Sesiones de asesoría', href: '/teacher/sessions', onClick: (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            returnFromMinutes();
          } },
          { label: 'Acta de asesoría', active: true },
        ]}>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Acta de asesoría</h1>
        {minutes.isLoading ? <Skeleton className="h-32 w-full max-w-5xl" /> :
          closing && needsClosing(closing.session) ? (
            <SessionMinutesForm key={minutesId} session={closing.session} projectName={closing.projectName}
              isSaving={sessions.isSaving} error={closeError} onCancel={returnFromMinutes}
              onSubmit={async (record) => {
                try {
                  await sessions.update(closing.session.projectId, minutesId, { status: 'DONE', ...record });
                  setRevision((current) => current + 1);
                  setFeedback({ type: 'success', message: 'Sesión cerrada con su acta.' });
                  returnFromMinutes();
                } catch (err) {
                  setCloseError(err instanceof Error ? err.message : 'No se pudo cerrar la sesión.');
                }
              }} />
          ) : <FeedbackAlert type="error" message={minutes.error ?? 'Esta sesión ya no está disponible para cerrar con acta.'} />}
      </PageWrapper>
    );
  }

  return (
    <PageWrapper animateEntrance={false} className="@container min-h-full max-w-none bg-[var(--sidebar-bg)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Sesiones de asesoría', active: true }]}
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Sesiones de asesoría</h1>
        <Button variant="navy" className={action} onClick={() => {
          if (view === 'list' || week < currentSessionWeek()) setWeek(currentSessionWeek());
          setView('week');
          setPickingSlot(true);
        }}><Plus size={16} aria-hidden="true" /> Agendar sesión</Button>
      </header>
      <SegmentedTabs ariaLabel="Vista de sesiones" value={view} onChange={(next) => { setView(next); setPickingSlot(false); }} className="self-start"
        options={[{ value: 'list', label: 'Listado', icon: <List size={16} /> }, { value: 'week', label: 'Agenda semanal', icon: <CalendarDays size={16} /> }]} />
      {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
      {view === 'list' ? (
        <>
          <form aria-label="Filtros de sesiones" className="flex flex-wrap items-end gap-3" onSubmit={(event) => event.preventDefault()}>
            <div className="w-full min-w-0 sm:flex-[1_1_15rem]">
              <Input type="search" label="Buscar proyecto o tema" aria-label="Buscar proyecto o tema" labelClassName="block" className={field}
                icon={<Search size={16} aria-hidden="true" />} value={draft.q} maxLength={120}
                onChange={(event) => changeFilters({ q: event.target.value })} />
            </div>
            <AdminSelectField label="Estado" options={statusOptions} value={draft.status} triggerClassName={field}
              className="flex w-full flex-col gap-1.5 space-y-0 sm:w-48" onChange={(status) => changeFilters({ status })} />
            <div className="grid w-full grid-cols-2 gap-3 sm:w-auto">
              <Input type="date" label="Desde" labelClassName="block" aria-label="Desde" className={field} value={draft.from}
                onChange={(event) => changeFilters({ from: event.target.value })} />
              <Input type="date" label="Hasta" labelClassName="block" aria-label="Hasta" className={field} value={draft.to}
                onChange={(event) => changeFilters({ to: event.target.value })} />
            </div>
            {(draft.q || draft.from || draft.to || draft.status !== 'ALL') && (
              <Button type="button" variant="ghost" className="normal-case tracking-normal" onClick={() => {
                clearLink(); setDraft({ q: '', status: 'ALL', from: '', to: '' }); setQuery(''); setPage(0);
              }}>Limpiar filtros</Button>
            )}
          </form>
          {invalidRange ? <p role="status" className="text-sm text-[var(--text-secondary)]">La fecha final debe ser igual o posterior a la inicial.</p> : <>
          <AdminDataTable items={rows} columns={columns} getRowKey={({ session }) => session.id} tableLabel="Listado de sesiones de asesoría"
            gridTemplateColumns="minmax(8.5rem,1.15fr) minmax(0,1.4fr) minmax(0,1.45fr) minmax(5rem,.65fr) minmax(8rem,.9fr) minmax(8.5rem,1fr)"
            appearance="neutral" cardClassName="mentor-list-table rounded-[var(--radius-md)] shadow-none" isLoading={list.isLoading}
            emptyState={<AdminEmptyState icon={<CalendarClock size={24} />} title="Sin sesiones" description="No se encontraron sesiones con estos filtros." />}
            isCompact={compact || isMobile}
            renderCompactItem={(row) => (
              <article className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4 text-sm">
                <h2 id={`mentor-session-${row.session.id}`} tabIndex={row.session.id === linkedId ? -1 : undefined} className="break-words font-semibold">{row.projectName}</h2>
                {dateCell(row.session)}
                <p className="break-words">{row.session.agenda}</p>
                <p className="text-[var(--text-secondary)]">{labels[row.session.modality] ?? row.session.modality}</p>
                <SessionStatus session={row.session} />
                {actions(row)}
              </article>
            )}
          />
          {list.data && list.data.totalElements > 0 && (
            <AdminDataTableFooter label="sesiones" totalItems={list.data.totalElements} page={list.data.page} size={list.data.size}
              totalPages={list.data.totalPages} first={list.data.first} last={list.data.last}
              onPageChange={(page) => { clearLink(); setPage(page); }} />
          )}
          </>}
        </>
      ) : (
        <div className="min-w-0" aria-busy={schedule.isLoading}>
          <MentorSessionCalendar week={week} sessions={schedule.data ?? []} name={name} onWeekChange={setWeek}
            isLoading={schedule.isLoading}
            onSchedule={pickingSlot ? (startsAt) => { setScheduleError(null); setScheduling(startsAt); } : undefined}
            onSelect={(session) => setSelected({ session, projectName: name(session) })} />
        </div>
      )}
      {selected && <MentorSessionDetails key={selected.session.id} {...selected} onClose={() => setSelected(null)} />}
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.docx,.png,.jpg,.jpeg,.xlsx,.zip"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          const target = uploadTarget.current;
          uploadTarget.current = null;
          if (file && target) void run(() => sessions.uploadMinutes(target.projectId, target.id, file), 'Acta adjuntada.');
        }}
      />
      {scheduling && <ScheduleSessionModal
        open
        initialStartsAt={scheduling}
        projects={projects}
        isSaving={sessions.isSaving}
        error={scheduleError}
        onOpenChange={(open) => { if (!open) { setScheduling(null); setScheduleError(null); } }}
        onSubmit={async (projectId, payload) => {
          try {
            await sessions.schedule(projectId, payload);
            setScheduling(null);
            setPickingSlot(false);
            setRevision((current) => current + 1);
            setFeedback({ type: 'success', message: 'Sesión agendada.' });
          } catch (err) {
            setScheduleError(err instanceof Error ? err.message : 'No se pudo agendar la sesión.');
          }
        }}
      />}
    </PageWrapper>
  );
}
