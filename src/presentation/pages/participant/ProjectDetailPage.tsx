import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { Modal, ModalContent, ModalTitle, ModalHeader, ModalDescription } from '@presentation/components/ui/Modal';
import { FormModalShell } from '@presentation/components/ui/FormModalShell';
import { ConfirmationModal } from '@presentation/components/ui/ConfirmationModal';
import { Textarea } from '@presentation/components/ui/Textarea';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { translateApiError } from '@shared/errorMessages';
import type { AdminProjectStage, ProjectDeliverable } from '@domain';
import { useId, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, ClipboardList, Pencil, Send, UsersRound } from 'lucide-react';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { useMediaQuery } from 'react-responsive';
import { isMobileOnly } from 'react-device-detect';
import { Badge } from '@presentation/components/ui/Badge';
import { SegmentedTabs, type SegmentedTabOption } from '@presentation/components/ui/SegmentedTabs';
import { Card } from '@presentation/components/ui/Card';
import { Loading } from '@presentation/components/ui/Spinner';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { ProjectCover } from '@presentation/components/admin/ProjectCover';
import { ProjectStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { useStudentResource } from '@presentation/hooks/participant/useStudentWorkspace';
import { container } from '@infrastructure/di/container';

const day = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' });
const dateTime = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' });
const deliverableLabels: Record<string, string> = { PENDING: 'Pendiente', SUBMITTED: 'Enviado', APPROVED: 'Aprobado', CHANGES_REQUESTED: 'Requiere cambios', OBSERVED: 'Observado', REJECTED: 'Rechazado' };

const raised = 'mentor-raised-action mentor-raised-action--navy normal-case tracking-normal';
type DetailTab = 'schedule' | 'deliverables' | 'team';
const tabs: SegmentedTabOption<DetailTab>[] = [
  { value: 'schedule', label: 'Cronograma' },
  { value: 'deliverables', label: 'Entregables' },
  { value: 'team', label: 'Equipo y asesoría' },
];
const closed = new Set(['ARCHIVED', 'COMPLETED', 'REJECTED']);

export function ProjectDetailPage() {
  const { id, deliverableId } = useParams<{ id: string; deliverableId: string }>();
  const user = useAuthStore((state) => state.session?.user);
  const panelId = useId();
  const actionFormId = useId();
  const narrow = useMediaQuery({ maxWidth: 639 });
  const compact = narrow || isMobileOnly;
  const [tab, setTab] = useState<DetailTab>(deliverableId ? 'deliverables' : 'schedule');
  const [pendingOnly, setPendingOnly] = useState(false);
  const [edit, setEdit] = useState<{ name: string; description: string; executiveSummary: string }>();
  const [revision, setRevision] = useState(0);
  const [action, setAction] = useState<{ kind: 'delivery'; item: ProjectDeliverable } | { kind: 'stage'; item: AdminProjectStage } | { kind: 'session' } | { kind: 'submit' }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [file, setFile] = useState<File>();
  const [documentId, setDocumentId] = useState('');
  const [requestedAt, setRequestedAt] = useState('');
  const [reason, setReason] = useState('');
  const load = useMemo(() => id ? (signal: AbortSignal) => container.projects.getById.execute(id, signal) : undefined, [id, revision]);
  const detail = useStudentResource(load);
  const project = detail.data;
  const projectId = project?.id;
  const loadDeliverables = useMemo(() => projectId ? (signal: AbortSignal) => container.deliverables.list.execute(projectId, signal, { size: 10, containing: deliverableId }) : undefined, [projectId, deliverableId, revision]);
  const loadSessions = useMemo(() => projectId ? (signal: AbortSignal) => container.mentors.listProjectSessions.execute(projectId, signal) : undefined, [projectId]);
  const deliverables = useStudentResource(loadDeliverables);
  const visibleDeliverables = deliverables.data?.content.filter((item) => !deliverableId || item.id === deliverableId);
  const deliveryOpen = action?.kind === 'delivery';
  const loadDocs = useMemo(() => projectId && deliveryOpen
    ? (signal: AbortSignal) => container.projects.listDocuments.execute(projectId, signal)
    : undefined, [deliveryOpen, projectId]);
  const documents = useStudentResource(loadDocs);
  const sessions = useStudentResource(loadSessions);
  const nextSessions = sessions.data?.filter(({ status, startsAt }) => status === 'SCHEDULED' && Date.parse(startsAt) >= Date.now())
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 3);
  const stages = project ? [...project.stages].sort((a, b) => a.orderIndex - b.orderIndex) : [];
  const members = project?.members.filter(({ active }) => active) ?? [];
  const owner = members.some((member) => member.role === 'OWNER' && member.userId === user?.id);
  const canManage = Boolean(owner && project && !closed.has(project.status) && user?.permissions.includes('PROJECT_UPDATE'));
  const canUpload = Boolean(owner && user?.permissions.includes('PROJECT_DOCUMENT_MANAGE'));
  const canSubmit = owner && project?.status === 'DRAFT' && user?.permissions.includes('PROJECT_SUBMIT');
  const visibleStages = pendingOnly ? stages.filter(({ completed }) => !completed) : stages;
  const hasMentor = members.some(({ role }) => role === 'MENTOR');

  function open(next: NonNullable<typeof action>) {
    setFile(undefined);
    setDocumentId('');
    setRequestedAt('');
    setReason('');
    setError(undefined);
    setSuccess(undefined);
    setAction(next);
  }

  async function saveAction() {
    if (!projectId || !action || busy) return;
    setError(undefined);
    setBusy(true);
    try {
      if (action.kind === 'delivery') {
        if (!file && !documentId) return;
        let chosen = documentId;
        if (file && !chosen) {
          const uploaded = await container.projects.uploadDocument.execute(projectId, file, 'EVIDENCE');
          chosen = uploaded.id;
          setDocumentId(chosen);
        }
        await container.deliverables.submit.execute(projectId, action.item.id, chosen);
        setSuccess('Entregable enviado para revisión.');
      } else if (action.kind === 'stage') {
        await container.projects.completeStage.execute(projectId, action.item.id);
        setSuccess('Hito marcado como completado.');
      } else if (action.kind === 'submit') {
        await container.projects.changeStatus.execute(projectId, 'SUBMITTED', 'Enviado a revisión por el propietario del proyecto.');
        setSuccess('Proyecto enviado a revisión.');
      } else {
        const instant = Date.parse(`${requestedAt}:00-05:00`);
        if (!reason.trim() || !Number.isFinite(instant) || instant <= Date.now()) {
          setError('Elige una fecha futura e indica el motivo de la asesoría.');
          return;
        }
        await container.messages.send.execute(projectId, `Solicitud de asesoría
Horario propuesto (Lima): ${dateTime.format(new Date(instant))}
Motivo: ${reason.trim()}`);
        setSuccess('Solicitud enviada al chat del proyecto. El asesor puede confirmar la sesión.');
      }
      setAction(undefined);
      if (action.kind !== 'session') setRevision((value) => value + 1);
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo completar la acción.'));
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    if (!project || !edit || !canManage || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const { campusCode, careerCode, startDate, endDate, visibility, tags, innovationLineId } = project;
      const lines = await container.innovationLines.list.execute();
      const line = lines.find(({ id }) => id === innovationLineId);
      if (!line || !campusCode || !careerCode || !startDate || !endDate) {
        setError('Faltan datos de registro del proyecto. Solicita su actualización a la administración.');
        return;
      }
      await container.projects.update.execute(project.id, {
        name: edit.name.trim(), description: edit.description.trim(), executiveSummary: edit.executiveSummary.trim(),
        innovationLineCode: line.code, campusCode, careerCode, startDate, endDate, visibility: visibility ?? undefined, tags,
      });
      setEdit(undefined);
      setSuccess('Proyecto actualizado.');
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo actualizar el proyecto.'));
    } finally {
      setBusy(false);
    }
  }

  async function download(item: ProjectDeliverable) {
    if (!projectId || !item.documentId || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const blob = await container.deliverables.downloadDocument.execute(projectId, item.id, item.documentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.fileName?.replace(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}-/i, '') || 'entregable';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo descargar el archivo.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageWrapper breadcrumbs={[{ label: 'Mis proyectos', href: '/projects' }, { label: project?.name ?? 'Proyecto', active: true }]} className="pb-8 [&>.content-section]:gap-4" animateEntrance={false}>
      {success && <FeedbackAlert type="success" message={success} />}
      {error && !edit && (!action || action.kind === 'stage' || action.kind === 'submit') && <FeedbackAlert type="error" message={error} />}
      {detail.loading && <Loading message="Cargando el proyecto…" />}
      {detail.failed && <FeedbackAlert type="error" message="Este proyecto no está disponible para tu cuenta." />}
      {project && <>
        <Card className="flex flex-wrap items-center gap-4 border border-[var(--border-default)] p-3 sm:p-4">
          <ProjectCover project={project} className="aspect-[8/5] h-auto w-24 shrink-0 sm:w-44" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="break-words text-xl font-bold sm:text-2xl">{project.name}</h1>
              <ProjectStatusBadge status={project.status} />
            </div>
            <p className="mt-1.5 max-w-[70ch] whitespace-pre-wrap break-words text-sm text-[var(--text-secondary)]">
              {project.description || project.executiveSummary}
            </p>
          </div>
          {(canManage || canSubmit) && (
            <div className="flex w-full flex-wrap gap-2 xl:w-auto">
              {canManage && <Button type="button" variant="navy" className={`h-11 px-4 ${raised}`} disabled={busy} onClick={() => {
                setError(undefined);
                setEdit({ name: project.name, description: project.description ?? '', executiveSummary: project.executiveSummary ?? '' });
              }}><Pencil size={16} /> Editar proyecto</Button>}
              {canSubmit && <Button type="button" variant="navy" className={`h-11 px-4 ${raised}`} disabled={busy}
                onClick={() => open({ kind: 'submit' })}><Send size={16} /> Enviar a revisión</Button>}
            </div>
          )}
        </Card>
        <SegmentedTabs value={tab} options={tabs} onChange={setTab} ariaLabel="Secciones del proyecto"
          appearance="underline" panelId={panelId} />
        <div role="tabpanel" id={panelId} aria-labelledby={`${panelId}-${tab}`} tabIndex={0}>
          {tab === 'schedule' && <Card className="space-y-4 border border-[var(--border-default)] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold sm:text-xl">Cronograma</h2>
              <div role="group" aria-label="Filtrar hitos" className="inline-flex rounded-full border border-[var(--border-default)] bg-[var(--surface-subtle)] p-0.5">
                {[{ label: 'Todos', pending: false }, { label: 'Pendientes', pending: true }].map(({ label, pending }) => (
                  <Button key={label} type="button" size="sm" aria-pressed={pendingOnly === pending}
                    variant={pendingOnly === pending ? 'navy' : 'ghost'}
                    className={pendingOnly === pending ? `min-h-10 text-xs ${raised}` : 'min-h-10 text-xs normal-case tracking-normal'}
                    onClick={() => setPendingOnly(pending)}>{label}</Button>
                ))}
              </div>
            </div>
            {visibleStages.length ? <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)]">
              <table className="w-full text-left text-sm" aria-label="Hitos del proyecto">
                <thead className="border-b border-[var(--border-default)] bg-[var(--surface-subtle)]">
                  <tr>
                    <th scope="col" className="px-3 py-2.5 sm:px-4">Hito</th>
                    {!compact && <th scope="col" className="w-1/4 px-4 py-2.5">Fecha límite</th>}
                    <th scope="col" className="w-[32%] px-3 py-2.5 sm:px-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {visibleStages.map(stage => {
                    const deadline = stage.endDate ? day.format(new Date(stage.endDate)) : 'Sin fecha';
                    return <tr key={stage.id}>
                      <th scope="row" className="break-words px-3 py-2.5 font-medium sm:px-4">
                        {stage.name}
                        {compact && <span className="mt-0.5 block text-xs font-normal text-[var(--text-muted)]">
                          {stage.endDate ? `Vence el ${deadline}` : deadline}
                        </span>}
                      </th>
                      {!compact && <td className="px-4 py-2.5 tabular-nums">{deadline}</td>}
                      <td className="px-3 py-2.5 sm:px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {stage.completed ? <CheckCircle2 aria-hidden="true" size={16} className="hidden text-[var(--color-success)] sm:block" />
                            : <Circle aria-hidden="true" size={16} className="hidden text-[var(--text-muted)] sm:block" />}
                          <Badge size="sm" variant={stage.completed ? 'success' : 'neutral'} className="text-xs font-semibold normal-case tracking-normal">
                            {stage.completed ? 'Completado' : 'Pendiente'}
                          </Badge>
                          {canManage && !stage.completed && <Button size="sm" variant="navy" disabled={busy} className={raised}
                            onClick={() => open({ kind: 'stage', item: stage })}>Completar hito</Button>}
                        </div>
                      </td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div> : <p className="text-sm text-[var(--text-secondary)]">{pendingOnly && stages.length
              ? 'No quedan hitos pendientes.' : 'Aún no hay hitos registrados.'}</p>}
          </Card>}
          {tab === 'team' && <Card className="space-y-4 border border-[var(--border-default)] p-4">
            <h2 className="flex items-center gap-2 text-lg font-bold"><UsersRound size={20} /> Equipo y asesoría</h2>
            <ul className="space-y-2">{members.map(member => <li key={member.id} className="text-sm">
              {member.fullName || 'Integrante'}{member.role === 'MENTOR' && ' · Asesor'}
            </li>)}</ul>
            {!hasMentor && <p className="text-sm text-[var(--text-secondary)]">Sin asesor asignado.</p>}
            {hasMentor && !closed.has(project.status) && (
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" variant="navy" className={raised} disabled={busy} onClick={() => open({ kind: 'session' })}>Solicitar asesoría</Button>
                <Link to={`/asesor/chat?proyecto=${project.id}`} className="text-sm font-semibold underline underline-offset-4">Ver chat con el asesor</Link>
              </div>
            )}
            {sessions.loading && <Loading message="Cargando sesiones…" />}
            {sessions.failed && <FeedbackAlert type="error" message="No se pudieron cargar las sesiones." />}
            {nextSessions?.length === 0 && <p className="text-sm text-[var(--text-secondary)]">Sin próximas sesiones.</p>}
            {nextSessions?.map(session => <Link key={session.id} to={`/notifications/sessions/${session.id}`} className="block text-sm font-semibold underline">
              {dateTime.format(new Date(session.startsAt))} · Ver sesión
            </Link>)}
          </Card>}
          {tab === 'deliverables' && <Card className="space-y-4 border border-[var(--border-default)] p-4">
            <h2 className="flex items-center gap-2 text-lg font-bold"><ClipboardList size={20} /> Entregables</h2>
            {deliverables.loading && <Loading message="Cargando entregables…" />}
            {deliverables.failed && <FeedbackAlert type="error" message="No se pudieron cargar los entregables." />}
            {visibleDeliverables?.length === 0 && <p className="text-sm text-[var(--text-secondary)]">{deliverableId ? "Entregable no disponible en este proyecto." : "Aún no hay entregables asociados."}</p>}
            {Boolean(visibleDeliverables?.length) && (
              <ul className="divide-y divide-[var(--border-default)] rounded-[var(--radius-md)] border border-[var(--border-default)]">
                {visibleDeliverables?.map(deliverable => {
                  const canSend = !closed.has(project.status) && !stages.find(({ id }) => id === deliverable.id)?.completed
                    && ['PENDING', 'CHANGES_REQUESTED'].includes(deliverable.status);
                  const comment = deliverable.latestEvaluation?.generalComment;
                  return (
                    <li key={deliverable.id} className="px-3 py-2.5 sm:px-4">
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <div className="min-w-0 flex-1 basis-48">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h3 className="break-words text-sm font-semibold [overflow-wrap:anywhere]">{deliverable.stageName}</h3>
                            <Badge size="sm" variant={deliverable.status === 'APPROVED' ? 'success' : deliverable.status === 'SUBMITTED' ? 'info' : 'default'}
                              className="normal-case tracking-normal">{deliverableLabels[deliverable.status] ?? deliverable.status}</Badge>
                            {deliverable.dueDate && <span className="text-xs text-[var(--text-muted)]">{day.format(new Date(deliverable.dueDate))}</span>}
                          </div>
                          {deliverable.fileName && <p className="mt-1 text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                            {deliverable.fileName.replace(/^[0-9a-f-]{36}-/i, '')}
                          </p>}
                        </div>
                        {(deliverable.documentId || canSend) && <div className="flex flex-wrap gap-2 pb-1">
                          {deliverable.documentId && <Button size="sm" variant="outlined" className="mentor-raised-action normal-case tracking-normal" disabled={busy}
                            onClick={() => void download(deliverable)}>Descargar archivo</Button>}
                          {canSend && <Button size="sm" variant="navy" className={raised} disabled={busy}
                            onClick={() => open({ kind: 'delivery', item: deliverable })}>
                            {deliverable.status === 'CHANGES_REQUESTED' ? 'Reenviar entregable' : 'Enviar entregable'}
                          </Button>}
                        </div>}
                      </div>
                      {comment && <details className="mt-1 text-sm">
                        <summary className="w-fit cursor-pointer py-1 text-xs font-semibold text-[var(--text-secondary)]">Comentario de revisión</summary>
                        <p className="mt-1 max-w-[70ch] whitespace-pre-wrap [overflow-wrap:anywhere]">{comment}</p>
                      </details>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>}
        </div>
      </>}
      <Modal open={Boolean(edit)} onOpenChange={(visible) => { if (!visible && !busy) { setEdit(undefined); setError(undefined); } }}>
        <ModalContent className="max-w-lg">
          <ModalHeader>
            <ModalTitle>Editar proyecto</ModalTitle>
            <ModalDescription>Actualiza el nombre, la descripción y el resumen ejecutivo.</ModalDescription>
          </ModalHeader>
          {edit && <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void saveEdit(); }}>
            <Input label="Nombre del proyecto" aria-label="Nombre del proyecto" value={edit.name} required maxLength={180} disabled={busy}
              onChange={(event) => setEdit({ ...edit, name: event.target.value })} />
            <Textarea label="Descripción" aria-label="Descripción" value={edit.description} required maxLength={2000} disabled={busy}
              onChange={(event) => setEdit({ ...edit, description: event.target.value })} />
            <Textarea label="Resumen ejecutivo" aria-label="Resumen ejecutivo" value={edit.executiveSummary} maxLength={1200} disabled={busy}
              onChange={(event) => setEdit({ ...edit, executiveSummary: event.target.value })} />
            {error && <FeedbackAlert type="error" message={error} />}
            <Button type="submit" variant="navy" className={raised} disabled={busy || !edit.name.trim() || !edit.description.trim()}>
              {busy ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </form>}
        </ModalContent>
      </Modal>
      <ConfirmationModal open={action?.kind === 'submit'} title="Enviar proyecto a revisión"
        description="El proyecto pasará de Borrador a Enviado para que el área de innovación lo revise."
        confirmLabel="Enviar a revisión" variant="navy" isConfirming={busy}
        onOpenChange={(visible) => { if (!visible && !busy) setAction(undefined); }} onConfirm={saveAction} />
      <ConfirmationModal open={action?.kind === 'stage'} title="Completar hito"
        description={action?.kind === 'stage' ? `El hito «${action.item.name}» quedará completado y no admitirá nuevos envíos.` : ''}
        confirmLabel="Completar hito" variant="navy" isConfirming={busy}
        onOpenChange={(visible) => { if (!visible && !busy) setAction(undefined); }} onConfirm={saveAction} />
      <Modal open={action?.kind === 'delivery' || action?.kind === 'session'}
        onOpenChange={(visible) => { if (!visible && !busy) setAction(undefined); }}>
        <FormModalShell
          className="max-h-[calc(100dvh_-_var(--space-4))] max-w-lg"
          title={action?.kind === 'session' ? 'Solicitar asesoría' : 'Enviar entregable'}
          description={action?.kind === 'session'
            ? 'Propón un horario al asesor. La solicitud se enviará al chat del proyecto.'
            : action?.kind === 'delivery' ? action.item.stageName : undefined}
          footer={<Button form={actionFormId} type="submit" variant="navy" className={`w-full sm:ml-auto sm:w-auto ${raised}`}
            disabled={busy || (deliveryOpen && !file && !documentId)}>
            {busy ? 'Procesando…' : action?.kind === 'session' ? 'Enviar solicitud' : 'Enviar a revisión'}
          </Button>}
        >
          <form id={actionFormId} className="min-w-0 space-y-4" onSubmit={(event) => { event.preventDefault(); void saveAction(); }}>
            {action?.kind === 'session' ? <>
              <Input aria-label="Horario propuesto" label="Horario propuesto · Lima" type="datetime-local" className="min-w-0" value={requestedAt}
                onChange={(event) => setRequestedAt(event.target.value)} required disabled={busy} />
              <Textarea aria-label="Motivo de la asesoría" label="Motivo de la asesoría" className="min-h-24 resize-y" rows={3} value={reason}
                onChange={(event) => setReason(event.target.value)} maxLength={400} required disabled={busy} />
            </> : <>
              {documents.loading && <Loading message="Cargando archivos del proyecto…" />}
              {documents.failed && <FeedbackAlert type="error" message="No se pudieron consultar los archivos del proyecto." />}
              {Boolean(documents.data?.length) && (
                <AdminSelectField label="Archivo del proyecto" value={documentId} disabled={busy}
                  placeholder="Selecciona un archivo"
                  options={(documents.data ?? []).map(({ id, fileName }) => ({ value: id, label: fileName }))}
                  onChange={(value) => { setDocumentId(value); setFile(undefined); }} />
              )}
              {!documents.loading && documents.data?.length === 0 && !canUpload &&
                <p className="text-sm text-[var(--text-secondary)]">El responsable del proyecto debe adjuntar primero un archivo.</p>}
              {canUpload && <Input key={documentId || 'new-file'} aria-label="Subir archivo nuevo" label="Subir archivo nuevo" type="file" accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.zip"
                disabled={busy} onChange={(event) => { setFile(event.target.files?.[0]); setDocumentId(''); }} />}
              {documentId && file && <p className="text-sm text-[var(--text-secondary)]">Archivo cargado. Puedes reintentar el envío.</p>}
            </>}
            {error && <FeedbackAlert type="error" message={error} />}
          </form>
        </FormModalShell>
      </Modal>
    </PageWrapper>
  );
}
