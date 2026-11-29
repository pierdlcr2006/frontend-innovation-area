import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '@presentation/components/ui/Modal';
import { Textarea } from '@presentation/components/ui/Textarea';
import { useEffect, useState } from 'react';
import { Inbox, UserRoundCheck } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import type { ApplicantAccessRequest, PageResponse } from '@domain';
import { container } from '@infrastructure/di/container';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { AdminDataTable, AdminDataTableFooter } from '@presentation/components/admin/AdminTable';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { ConfirmationModal } from '@presentation/components/ui/ConfirmationModal';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { translateApiError } from '@shared/errorMessages';

const dateFormat = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });

export function AdminApplicantAccessPage() {
  const compact = useMediaQuery({ maxWidth: 767 }) || isMobile || isTablet;
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<PageResponse<ApplicantAccessRequest>>();
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<ApplicantAccessRequest>();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState<string>();
  const [feedback, setFeedback] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    void container.applicantAccess.listPending.execute(page, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (page > 0 && result.content.length === 0) {
        setPage(Math.max(0, result.totalPages - 1));
        return;
      }
      setData(result);
      setIsLoading(false);
    }).catch((cause) => {
      if (controller.signal.aborted) return;
      setError(translateApiError(cause, 'No se pudieron cargar las solicitudes.'));
      setIsLoading(false);
    });
    return () => controller.abort();
  }, [page, revision]);

  async function approve() {
    if (!selected || isApproving) return;
    setIsApproving(true);
    setError(undefined);
    try {
      if (rejecting) {
        await container.applicantAccess.reject.execute(selected.id, reason.trim());
        setFeedback(`Se rechazó la solicitud de ${selected.fullName}.`);
      } else {
        await container.applicantAccess.approve.execute(selected.id);
        setFeedback(`Se habilitó el acceso como postulante para ${selected.fullName}.`);
      }
      setSelected(undefined);
      setIsLoading(true);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo guardar la decisión.'));
      setSelected(undefined);
    } finally {
      setIsApproving(false);
    }
  }

  const identity = (item: ApplicantAccessRequest) => (
    <div className="min-w-0 break-words">
      <p className="font-bold text-[var(--text-primary)]">{item.fullName}</p>
      <p className="text-sm text-[var(--text-muted)]">{item.email}</p>
    </div>
  );

  const action = (item: ApplicantAccessRequest) => (
    <div className="flex flex-wrap gap-2">
    <Button variant="navy" size="sm" aria-label={`Aprobar solicitud de ${item.fullName}`} disabled={isLoading}
      onClick={() => { setFeedback(undefined); setRejecting(false); setSelected(item); }} className="normal-case tracking-normal">
      <UserRoundCheck size={16} aria-hidden="true" /> Aprobar
    </Button>
    <Button variant="outlined" size="sm" aria-label={`Rechazar solicitud de ${item.fullName}`} disabled={isLoading}
      onClick={() => { setFeedback(undefined); setReason(''); setRejecting(true); setSelected(item); }} className="normal-case tracking-normal">
      Rechazar
    </Button>
    </div>
  );

  return (
    <PageWrapper breadcrumbs={[{ label: 'Solicitudes de postulante', active: true }]} className="space-y-5">
      <Card className="border border-[var(--border-default)]">
        <p className="font-semibold text-[var(--text-primary)]">Solicitudes pendientes</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Al aprobar una solicitud, la cuenta podrá enviar propuestas y consultar sus propias postulaciones.
        </p>
      </Card>
      {feedback && <FeedbackAlert type="success" message={feedback} />}
      {error && <FeedbackAlert type="error" message={error} />}
      <AdminDataTable
        items={data?.content ?? []}
        columns={[
          { key: 'identidad', header: 'Invitado', render: identity },
          { key: 'fecha', header: 'Fecha de solicitud', render: (item) => dateFormat.format(new Date(item.requestedAt)) },
          { key: 'acciones', header: 'Acción', render: action, cellClassName: 'flex justify-end', headerClassName: 'text-right' },
        ]}
        getRowKey={(item) => item.id}
        gridTemplateColumns="minmax(0, 2fr) minmax(0, 1fr) max-content"
        tableLabel="Solicitudes de acceso como postulante"
        isLoading={isLoading}
        isCompact={compact}
        renderCompactItem={(item) => (
          <Card className="flex flex-col items-start gap-3 border border-[var(--border-default)]">
            {identity(item)}
            <p className="text-sm text-[var(--text-secondary)]">Solicitó acceso el {dateFormat.format(new Date(item.requestedAt))}</p>
            {action(item)}
          </Card>
        )}
        emptyState={!error && <AdminEmptyState icon={<Inbox size={24} />} title="No hay solicitudes pendientes" description="Las solicitudes nuevas aparecerán aquí." />}
        footer={data && data.totalPages > 1 && (
          <AdminDataTableFooter label="solicitudes" totalItems={data.totalElements} page={data.page}
            size={data.size} totalPages={data.totalPages} first={data.first} last={data.last} isLoading={isLoading}
            variant={compact ? 'card' : 'table'} onPageChange={(next) => {
              setError(undefined);
              setIsLoading(true);
              setPage(next);
            }} />
        )}
      />
      <ConfirmationModal open={Boolean(selected) && !rejecting} title="Aprobar acceso como postulante"
        description={`Se asignará el rol Postulante a ${selected?.fullName ?? ''}.`}
        confirmLabel="Confirmar aprobación" variant="navy" isConfirming={isApproving} onConfirm={approve}
        onOpenChange={(open) => { if (!open && !isApproving) setSelected(undefined); }} />
      <Modal open={Boolean(selected) && rejecting} onOpenChange={(open) => { if (!open && !isApproving) setSelected(undefined); }}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>Rechazar solicitud de acceso</ModalTitle>
            <ModalDescription>La persona verá el motivo y podrá volver a solicitar acceso.</ModalDescription>
          </ModalHeader>
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); if (reason.trim()) void approve(); }}>
            <Textarea label="Motivo del rechazo" aria-label="Motivo del rechazo" value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={500} rows={4} disabled={isApproving} />
            <Button type="submit" variant="danger" disabled={!reason.trim() || isApproving}>{isApproving ? 'Guardando…' : 'Confirmar rechazo'}</Button>
          </form>
        </ModalContent>
      </Modal>
    </PageWrapper>
  );
}
