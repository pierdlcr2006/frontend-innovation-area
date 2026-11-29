import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Search } from 'lucide-react';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import type { ApplicationSummary, EventEditionListItem } from '@domain';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { APPLICATION_STATUS_OPTIONS, ApplicationStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { AdminDataTable, AdminDataTableFooter, type AdminDataTableColumn } from '@presentation/components/admin/AdminTable';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { PostulacionFormModal } from '@presentation/components/participant/PostulacionFormModal';
import { ReferralDocumentPreview } from '@presentation/components/teacher/ReferralDocumentPreview';
import { formatDateTime } from '@presentation/components/teacher/teacherFormat';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { Input } from '@presentation/components/ui/Input';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '@presentation/components/ui/Modal';
import { useMyReferrals } from '@presentation/hooks/teacher/useMyReferrals';
import { useReferralActions } from '@presentation/hooks/teacher/useReferralActions';

const PAGE_SIZE = 10;
const raised = 'mentor-raised-action mentor-raised-action--navy min-h-11 normal-case tracking-normal';
const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const callName = (item: ApplicationSummary) => item.callTitle || item.editionName || item.eventName || 'Convocatoria sin nombre';
const callKey = (item: ApplicationSummary) => item.callId || item.eventEditionId || callName(item);

export function TeacherReferralsPage() {
  const [params, setParams] = useSearchParams();
  const linkedId = params.get('applicationId');
  const [query, setQuery] = useState('');
  const [call, setCall] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [attachmentId, setAttachmentId] = useState<string | null>(null);
  const [active, setActive] = useState<ApplicationSummary | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [edition, setEdition] = useState<EventEditionListItem | null>(null);
  const [notice, setNotice] = useState(false);
  const compact = useMediaQuery({ maxWidth: 1100 });
  const { referrals, isLoading, error } = useMyReferrals(revision);
  useEffect(() => {
    if (!linkedId) return;
    const linked = referrals.find((item) => item.id === linkedId);
    if (linked) {
      setAttachmentId(null);
      setActive(linked);
    }
  }, [linkedId, referrals]);

  const closeDetail = () => {
    setActive(null);
    if (linkedId) {
      const next = new URLSearchParams(params);
      next.delete('applicationId');
      setParams(next, { replace: true });
    }
  };

  const { detail, editions, saving, submitError, clearSubmitError, submit } = useReferralActions(active?.id ?? null, choosing);
  const attachment = detail?.data?.documents.find((item) => item.id === attachmentId);
  const latest = detail?.data?.reviews.filter((review) => active?.status !== 'OBSERVED' || review.decision === 'OBSERVED')
    .sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))[0];
  const calls = [...new Map(referrals.map((item) => [callKey(item), callName(item)])).entries()];
  const filtered = referrals.filter((item) => (call === 'all' || callKey(item) === call)
    && (status === 'all' || item.status === status) && normalize(item.title).includes(normalize(query)));
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const current = Math.min(page, Math.max(0, totalPages - 1));
  const action = (item: ApplicationSummary) => (
    <Button variant="navy" size="sm" className={`${raised} w-full px-2 text-xs`} onClick={() => { setAttachmentId(null); setActive(item); }}>
      {item.status === 'OBSERVED' ? 'Revisar observación' : 'Ver detalle'}
    </Button>
  );
  const projectTitle = (item: ApplicationSummary) => (
    <div className="min-w-0">
      <strong className="break-words">{item.title}</strong>
      {item.status === 'OBSERVED' && <p className="text-xs text-[var(--text-muted)]">Requiere corrección</p>}
    </div>
  );
  const columns: AdminDataTableColumn<ApplicationSummary>[] = [
    { key: 'project', header: 'Proyecto', render: projectTitle },
    { key: 'call', header: 'Convocatoria', render: (item) => <span className="break-words">{callName(item)}</span> },
    { key: 'submitted', header: 'Fecha de envío', render: (item) => formatDateTime(item.submittedAt) },
    { key: 'status', header: 'Estado', render: (item) => <ApplicationStatusBadge status={item.status} /> },
    { key: 'action', header: 'Acción', render: action },
  ];

  return (
    <PageWrapper animateEntrance={false} className="max-w-none bg-[var(--surface-base)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Proyectos referidos', active: true }]}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Proyectos referidos</h1>
        <Button variant="navy" className={raised} onClick={() => setChoosing(true)}>Referir proyecto</Button>
      </div>
      {error && <FeedbackAlert type="error" message={error} />}
      {notice && <FeedbackAlert type="success" message="El proyecto se refirió a la convocatoria." onDismiss={() => setNotice(false)} />}
      <div className="grid gap-3 md:grid-cols-3 [&_input]:rounded-[var(--radius-md)] [&_input]:border [&_input]:border-solid [&_input]:border-[var(--border-default)] [&_input]:shadow-none [&_input:hover]:shadow-none [&_input:focus]:shadow-none [&_button[role=combobox]]:shadow-none [&_button[role=combobox]:hover]:shadow-none">
        <Input label="Buscar proyecto" aria-label="Buscar proyecto" type="search" icon={<Search size={16} />}
          placeholder="Buscar por título del proyecto…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} />
        <AdminSelectField label="Convocatoria" value={call} onChange={(value) => { setCall(value); setPage(0); }}
          options={[{ value: 'all', label: 'Todas las convocatorias' }, ...calls.map(([value, label]) => ({ value, label }))]}
          triggerClassName="rounded-[var(--radius-md)] border border-[var(--border-default)] shadow-none" />
        <AdminSelectField label="Estado" value={status} onChange={(value) => { setStatus(value); setPage(0); }}
          options={[{ value: 'all', label: 'Todos los estados' }, ...APPLICATION_STATUS_OPTIONS]}
          triggerClassName="rounded-[var(--radius-md)] border border-[var(--border-default)] shadow-none" />
      </div>
      <AdminDataTable appearance="neutral" tableLabel="Proyectos referidos" items={filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)}
        columns={columns} getRowKey={(item) => item.id} gridTemplateColumns="minmax(0,1.7fr) minmax(0,1.2fr) minmax(8rem,0.9fr) minmax(7rem,0.8fr) minmax(10rem,1fr)"
        isLoading={isLoading} isCompact={isMobileOnly || compact} cardClassName="mentor-list-table rounded-[var(--radius-md)] shadow-none"
        renderCompactItem={(item) => <Card className="space-y-3 border border-[var(--border-default)] shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-2">{projectTitle(item)}<ApplicationStatusBadge status={item.status} /></div>
          <p className="text-sm text-[var(--text-secondary)]">{callName(item)} · {formatDateTime(item.submittedAt)}</p>
          {action(item)}
        </Card>}
        emptyState={error ? <p role="status">El listado no está disponible.</p> :
          <AdminEmptyState icon={<FileText size={24} />} title={referrals.length ? 'Sin resultados' : 'Sin proyectos referidos'}
            description={referrals.length ? 'Prueba con otros filtros.' : 'Aquí podrás consultar el estado de evaluación de tus referidos.'} />}
        footer={<AdminDataTableFooter label="proyectos" totalItems={filtered.length} page={current} size={PAGE_SIZE} totalPages={totalPages}
          first={current === 0} last={current + 1 >= totalPages} onPageChange={setPage} />} />

      {active && <Modal open onOpenChange={(open) => { if (!open) closeDetail(); }}>
        <ModalContent className="max-w-[calc(100%-2rem)] sm:max-w-3xl">
          <ModalHeader className="pr-12">
            <ModalTitle className="break-words">{attachment ? attachment.fileName.replace(/^[0-9a-f-]{36}-/i, '') : active.title}</ModalTitle>
            <ModalDescription>{attachment ? 'Vista previa del documento' : callName(active)}</ModalDescription>
          </ModalHeader>
          <div className="min-h-0 space-y-4 overflow-auto px-2 pb-3 pt-4">
            {attachment ? (
              <ReferralDocumentPreview key={attachment.id} referralId={active.id} attachment={attachment}
                onBack={() => setAttachmentId(null)} />
            ) : <>
              <ApplicationStatusBadge status={detail?.data?.status ?? active.status} />
              {!detail && <p role="status">Cargando detalle…</p>}
              {detail?.error && <FeedbackAlert type="error" message={detail.error} />}
              {detail?.data && <>
                <p className="text-sm">Envío · {formatDateTime(detail.data.submittedAt)}</p>
                {latest && <section className="space-y-1 border-t border-[var(--border-default)] pt-3">
                  <h3 className="font-semibold">{active.status === 'OBSERVED' ? 'Observación de la evaluación' : 'Última evaluación'}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{formatDateTime(latest.reviewedAt)}</p>
                  <p className="whitespace-pre-wrap break-words text-sm">{latest.comments || 'Sin comentarios registrados.'}</p>
                </section>}
                {active.status === 'OBSERVED' && !latest && <p className="text-sm">La evaluación no tiene comentarios registrados.</p>}
                {detail.data.solution && <section className="space-y-1"><h3 className="font-semibold">Solución propuesta</h3>
                  <p className="whitespace-pre-wrap break-words text-sm">{detail.data.solution}</p></section>}
                {detail.data.documents.length > 0 && <section className="space-y-1"><h3 className="font-semibold">Documentos adjuntos</h3>
                  <ul className="space-y-2 text-sm">{detail.data.documents.map((document) => (
                    <li key={document.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="break-all">{document.fileName.replace(/^[0-9a-f-]{36}-/i, '')}</span>
                      <Button variant="navy" size="sm" className={raised}
                        onClick={() => setAttachmentId(document.id)}>
                        Ver documento
                      </Button>
                    </li>
                  ))}</ul>
                </section>}
              </>}
            </>}
          </div>
        </ModalContent>
      </Modal>}

      {choosing && <Modal open onOpenChange={setChoosing}>
        <ModalContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
          <ModalHeader><ModalTitle>Referir proyecto</ModalTitle><ModalDescription>Elige una convocatoria abierta de Pitch Competition.</ModalDescription></ModalHeader>
          {!editions && <p className="mt-4" role="status">Buscando convocatorias…</p>}
          {editions?.error && <FeedbackAlert type="error" message={editions.error} />}
          {editions?.data?.length === 0 && <p className="mt-4">No hay convocatorias habilitadas para referir proyectos.</p>}
          {Boolean(editions?.data?.length) && <div className="mt-4 px-1 pb-3 [&_button[role=combobox]]:border [&_button[role=combobox]]:border-solid [&_button[role=combobox]]:border-[var(--border-default)] [&_button[role=combobox]]:shadow-none [&_button[role=combobox]:hover]:shadow-none">
            <AdminSelectField label="Convocatoria" value="" placeholder="Selecciona una convocatoria"
              triggerClassName="rounded-[var(--radius-md)]"
              options={editions?.data?.map((item) => ({ value: item.id, label: item.name })) ?? []}
              onChange={(id) => {
                setEdition(editions?.data?.find((item) => item.id === id) ?? null);
                clearSubmitError();
                setChoosing(false);
              }} />
          </div>}
        </ModalContent>
      </Modal>}

      {edition && <PostulacionFormModal key={edition.id} referral open editionId={edition.id} editionName={edition.name} isSaving={saving}
        submissionError={submitError} onOpenChange={(open) => { if (!open && !saving) setEdition(null); }}
        onSubmit={async (input) => {
          const result = await submit(edition.id, input);
          if (result) {
            setPage(0);
            setQuery('');
            setCall('all');
            setStatus('all');
            setRevision((value) => value + 1);
            setNotice(true);
            setEdition(null);
          }
          return result;
        }} />}
    </PageWrapper>
  );
}
