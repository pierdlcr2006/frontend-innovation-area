import { useState } from 'react';
import { isMobile } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, UserCheck } from 'lucide-react';
import type { MentorAssignment } from '@domain';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { MentorAssignmentStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { AdminDataTable, AdminDataTableFooter, type AdminDataTableColumn } from '@presentation/components/admin/AdminTable';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle, ModalTrigger } from '@presentation/components/ui/Modal';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { MentorAssignmentProjectPreview } from '@presentation/components/teacher/MentorAssignmentProjectPreview';
import { formatDateTime } from '@presentation/components/teacher/teacherFormat';
import { useMentorAssignments } from '@presentation/hooks/teacher/useMentorAssignments';
import { readTeacherRecordId, teacherProjectFollowUpPath, useFocusTeacherRecord } from '@presentation/hooks/teacher/useTeacherRecordLink';

const statuses = [
  { value: 'ALL', label: 'Todos los estados' },
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'ACCEPTED', label: 'Aceptada' },
  { value: 'REJECTED', label: 'Rechazada' },
  { value: 'SUPERSEDED', label: 'Reemplazada' },
];
const responseDate = (item: MentorAssignment) => item.respondedAt ? formatDateTime(item.respondedAt) : '—';
const actionClass = 'min-h-11 rounded-full px-3 text-xs normal-case tracking-normal';
const raisedAction = 'mentor-raised-action mentor-raised-action--navy';
const filterControl = 'rounded-[var(--radius-md)] [border:1px_solid_var(--border-default)] [box-shadow:none]! focus-visible:[outline:2px_solid_var(--border-brand)]';

function assignmentDates(item: MentorAssignment) {
  return (
    <dl className="grid gap-4 border-t border-[var(--border-default)] pt-4 text-sm sm:grid-cols-2">
      <div>
        <dt className="font-semibold">Asignado el</dt>
        <dd className="mt-1 text-[var(--text-secondary)]">{formatDateTime(item.assignedAt)}</dd>
      </div>
      <div>
        <dt className="font-semibold">Respondido el</dt>
        <dd className="mt-1 text-[var(--text-secondary)]">{item.respondedAt ? responseDate(item) : 'Sin respuesta registrada'}</dd>
      </div>
    </dl>
  );
}

export function TeacherAssignmentsPage() {
  const [params, setParams] = useSearchParams();
  const linkedId = readTeacherRecordId(params, 'assignmentId');
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(0);
  const isNarrow = useMediaQuery({ maxWidth: 1199 });
  const { result, isLoading, error, busyId, respond } = useMentorAssignments({
    q: query || undefined, status: status === 'ALL' ? undefined : status,
    assignmentId: linkedId ?? undefined, page: linkedId ? 0 : page, size: 10,
  });
  const assignments = result?.content ?? [];
  const linkedAssignment = !isLoading && assignments.some((item) => item.id === linkedId);
  useFocusTeacherRecord(linkedAssignment ? `mentor-assignment-${linkedId}` : null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const clearLink = () => {
    if (!linkedId) return;
    const next = new URLSearchParams(params);
    next.delete('assignmentId');
    setParams(next, { replace: true });
  };

  const answer = async (projectId: string, accept: boolean) => {
    try {
      setFeedback({ type: 'success', message: await respond(projectId, accept) });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo responder.' });
    }
  };

  const issue = error ?? (!isLoading && linkedId && !linkedAssignment ? 'Esa invitación ya no está disponible.' : null);
  const hasFilters = Boolean(query || status !== 'ALL' || linkedId);
  const alert = feedback ?? (issue ? { type: 'error' as const, message: issue } : null);

  const responseButtons = (item: MentorAssignment) => (
    <>
      <Button size="sm" variant="ghost" className={`${actionClass} mentor-raised-action mentor-assignment-action--reject`} disabled={busyId !== null} onClick={() => void answer(item.projectId, false)}>Rechazar</Button>
      <Button size="sm" variant="navy" className={`${actionClass} ${raisedAction}`} disabled={busyId !== null} onClick={() => void answer(item.projectId, true)}>Aceptar</Button>
    </>
  );

  const actions = (item: MentorAssignment) => (
    <div className="flex flex-wrap items-center gap-2">
      <Modal onOpenChange={(open) => { if (open) setFeedback(null); }}>
        <ModalTrigger asChild>
          <Button id={`mentor-assignment-${item.id}`} size="sm" variant="ghost" className={`${actionClass} mentor-raised-action mentor-assignment-action--detail`}>Ver detalle</Button>
        </ModalTrigger>
        <ModalContent className="w-[calc(100%-2rem)] rounded-[var(--radius-lg)] sm:max-w-2xl lg:max-w-3xl">
          <ModalHeader className="shrink-0 pr-12 text-left">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <img src="/logo.png" alt="Centro de Innovación Tecsup" className="h-8 w-auto object-contain" />
              <ModalTitle>Detalle de la asignación</ModalTitle>
            </div>
            <ModalDescription className="sr-only">Información del proyecto y estado de la invitación de mentoría.</ModalDescription>
          </ModalHeader>
          <div className="mt-4 min-h-0 space-y-4 overflow-y-auto">
            {feedback?.type === 'error' && <FeedbackAlert type="error" message={feedback.message} onDismiss={() => setFeedback(null)} />}
            <MentorAssignmentProjectPreview assignmentId={item.id} projectName={item.projectName}
              status={<MentorAssignmentStatusBadge status={item.status} />}>
              {assignmentDates(item)}
            </MentorAssignmentProjectPreview>
          </div>
          {item.status === 'PENDING' && (
            <div className="mt-4 flex shrink-0 flex-wrap justify-end gap-2 border-t border-[var(--border-default)] pt-4 pb-1">
              {responseButtons(item)}
            </div>
          )}
        </ModalContent>
      </Modal>
      {item.status === 'PENDING' && responseButtons(item)}
      {item.status === 'ACCEPTED' && (
        <Link to={teacherProjectFollowUpPath(item.projectId)} className={`${actionClass} ${raisedAction} inline-flex items-center justify-center bg-[var(--color-brand-500)] font-bold text-[var(--text-inverse)] hover:brightness-110`}>Ver seguimiento</Link>
      )}
    </div>
  );

  const columns: AdminDataTableColumn<MentorAssignment>[] = [
    { key: 'project', header: 'Proyecto', render: (item) => <span className="break-words font-semibold">{item.projectName}</span> },
    { key: 'assigned', header: 'Asignado el', render: (item) => formatDateTime(item.assignedAt) },
    { key: 'responded', header: 'Respondido el', render: responseDate },
    { key: 'status', header: 'Estado', render: (item) => <MentorAssignmentStatusBadge status={item.status} /> },
    { key: 'actions', header: 'Acciones', render: actions },
  ];

  return (
    <PageWrapper
      animateEntrance={false}
      className="min-h-full max-w-none bg-[var(--sidebar-bg)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Asignaciones', active: true }]}
    >
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Asignaciones de mentoría</h1>
      {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={feedback ? () => setFeedback(null) : undefined} />}
      <form
        aria-label="Filtros de asignaciones"
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => { event.preventDefault(); clearLink(); setPage(0); setQuery(searchInput.trim()); }}
      >
        <div className="w-full min-w-0 sm:max-w-[34rem] sm:flex-[1_1_20rem]">
          <Input type="search" label="Buscar proyecto" labelClassName="block" aria-label="Buscar proyecto" maxLength={120} className={filterControl}
            icon={<Search size={16} aria-hidden="true" />} placeholder="Nombre del proyecto" value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <AdminSelectField label="Estado" value={status} options={statuses} className="flex w-full flex-col gap-1.5 space-y-0 sm:w-56" triggerClassName={filterControl}
          onChange={(value) => { clearLink(); setStatus(value); setPage(0); }}
        />
        <Button type="submit" variant="navy" className={`${raisedAction} rounded-full normal-case tracking-normal`}>Buscar</Button>
        {(hasFilters || searchInput) && (
          <Button type="button" variant="ghost" className="normal-case tracking-normal"
            onClick={() => { clearLink(); setSearchInput(''); setQuery(''); setStatus('ALL'); setPage(0); }}>
            {linkedId ? 'Ver todas' : 'Limpiar filtros'}
          </Button>
        )}
      </form>
      <AdminDataTable
        tableLabel="Asignaciones de mentoría"
        appearance="neutral"
        cardClassName="mentor-list-table rounded-[var(--radius-md)] shadow-none"
        items={assignments}
        columns={columns}
        getRowKey={(item) => item.id}
        gridTemplateColumns="minmax(0, 1.65fr) minmax(0, 1fr) minmax(0, 1fr) minmax(6.5rem, .65fr) minmax(16rem, 1.5fr)"
        isLoading={isLoading}
        isCompact={isNarrow || isMobile}
        renderCompactItem={(item) => (
          <article className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="min-w-0 break-words font-semibold">{item.projectName}</h2>
              <MentorAssignmentStatusBadge status={item.status} />
            </div>
            <p className="text-sm text-[var(--text-secondary)]">Asignado el {formatDateTime(item.assignedAt)}</p>
            {item.respondedAt && <p className="text-sm text-[var(--text-secondary)]">Respondido el {responseDate(item)}</p>}
            {actions(item)}
          </article>
        )}
        emptyState={
          <AdminEmptyState icon={<UserCheck size={24} />} title={hasFilters ? 'Sin resultados' : 'Sin asignaciones'}
            description={hasFilters ? 'Prueba otra búsqueda o limpia los filtros.' : 'Cuando te asignen como mentor, podrás responder la invitación aquí.'}
          />
        }
      />
      {!isLoading && result && result.totalElements > 0 && (
        <AdminDataTableFooter label="asignaciones" totalItems={result.totalElements} page={result.page} size={result.size}
          totalPages={result.totalPages} first={result.first} last={result.last} onPageChange={setPage}
        />
      )}
    </PageWrapper>
  );
}
