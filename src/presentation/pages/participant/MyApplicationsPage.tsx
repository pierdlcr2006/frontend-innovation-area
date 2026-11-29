import { useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Layers, Pencil, Inbox, FileText, RotateCw, Trash2, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EventCoverImage } from '@presentation/components/events/EventCoverImage';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';
import {
  ApplicationStatusBadge,
  applicationOriginText,
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_ORIGIN_OPTIONS,
} from '../../components/admin/AdminStatusBadge';
import { EditApplicationModal } from '@presentation/components/participant/EditApplicationModal';
import { useApplicationRequirements } from '@presentation/hooks/participant/useApplicationRequirements';
import type { UpdateApplicationInput } from '@application/dtos';
import { MyApplicationDetailModal } from '../../components/participant/MyApplicationDetailModal';
import { useMyApplications } from '../../hooks/participant/useMyApplications';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary } from '@domain';

const STATUS_FILTERS = [{ value: 'all', label: 'Todos los estados' }, ...APPLICATION_STATUS_OPTIONS];
const ORIGIN_FILTERS = [{ value: 'all', label: 'Todos los orígenes' }, ...APPLICATION_ORIGIN_OPTIONS];

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

/**
 * Historial de postulaciones del participante (GET /v1/applications/me/history):
 * paginado y ordenado desde la más reciente por el backend, con filtro de estado
 * resuelto por API. Búsqueda por título y filtro de origen se aplican sobre la
 * página actual. Permite ver el detalle completo y retirar cuando el estado lo
 * habilita (availableActions), así como corregir y reenviar una postulación observada.
 */
export function MyApplicationsPage() {
  const apps = useMyApplications();
  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState('all');
  const [editTarget, setEditTarget] = useState<ApplicationSummary | null>(null);
  const { requirements } = useApplicationRequirements(editTarget?.eventEditionId ?? undefined, editTarget?.originType, editTarget?.challengeId ?? undefined);
  const [detailTarget, setDetailTarget] = useState<ApplicationSummary | null>(null);
  const [params] = useSearchParams();
  const linkedApplicationId = params.get('applicationId');
  const openCorrection = params.get('action') === 'correct';
  const { getDetail } = apps;
  useEffect(() => {
    if (!linkedApplicationId) return;
    const controller = new AbortController();
    void getDetail(linkedApplicationId, controller.signal).then((application) => {
      if (controller.signal.aborted) return;
      if (openCorrection && application.status === 'OBSERVED' && (application.availableActions?.includes('EDIT') ?? true)) {
        setEditTarget(application);
      } else {
        setDetailTarget(application);
      }
    }).catch(() => {
      if (!controller.signal.aborted) setLinkedError('No se pudo abrir la postulación del aviso.');
    });
    return () => controller.abort();
  }, [linkedApplicationId, getDetail, openCorrection]);
  const [linkedError, setLinkedError] = useState<string | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<ApplicationSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return apps.applications.filter((a) => {
      if (originFilter !== 'all' && String(a.originType).toUpperCase() !== originFilter) return false;
      if (term && !(a.title.toLowerCase().includes(term) || a.status.toLowerCase().includes(term))) return false;
      return true;
    });
  }, [apps.applications, search, originFilter]);

  const hasActiveFilters = Boolean(search.trim()) || apps.status !== 'all' || originFilter !== 'all';

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    try {
      await apps.withdraw(withdrawTarget.id);
      setFeedback({ type: 'success', message: 'Postulación retirada.' });
    } catch (error) {
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo retirar la postulación.';
      setFeedback({ type: 'error', message });
    } finally {
      setWithdrawTarget(null);
    }
  };

  const handleEdit = async (id: string, input: UpdateApplicationInput) => {
    try {
      const updated = await apps.update(id, input);
      setFeedback({ type: 'success', message: editTarget?.status === 'OBSERVED'
        ? 'Se guardaron las correcciones. Cuando estén listas, reenvía la postulación.'
        : 'Se guardaron los cambios de la postulación.' });
      return updated;
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof ApiClientError ? error.message : 'No se pudieron guardar los cambios.' });
      return null;
    }
  };

  const handleResubmit = async (app: ApplicationSummary) => {
    try {
      await apps.resubmit(app.id);
      setFeedback({ type: 'success', message: `"${app.title}" fue reenviada a evaluación.` });
    } catch (error) {
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo reenviar la postulación.';
      setFeedback({ type: 'error', message });
    }
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Postulaciones', active: true },
        ]}
        className="pb-20 space-y-6"
      >
        {linkedError && <FeedbackAlert type="error" message={linkedError} onDismiss={() => setLinkedError(null)} /> }
        <AdminToolbar
          search={{
            ariaLabel: 'Buscar postulaciones',
            value: search,
            placeholder: 'Buscar por título o estado',
            onChange: setSearch,
          }}
          filters={[
            {
              ariaLabel: 'Filtrar por estado',
              value: apps.status,
              placeholder: 'Estado',
              options: STATUS_FILTERS,
              onChange: apps.setStatus,
            },
            {
              ariaLabel: 'Filtrar por origen',
              value: originFilter,
              placeholder: 'Origen',
              options: ORIGIN_FILTERS,
              onChange: setOriginFilter,
            },
          ]}
        />

        {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}
        {apps.error && <FeedbackAlert type="error" message={apps.error} />}

        <section className="grid grid-cols-1 gap-[var(--space-4)]">
          {apps.isLoading ? (
            <Loading message="Cargando tus postulaciones..." className="col-span-full" />
          ) : filtered.length === 0 ? (
            <div className="min-w-0">
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title={hasActiveFilters ? 'Sin resultados' : 'Aún no tienes postulaciones'}
                description={hasActiveFilters ? 'No encontramos postulaciones que coincidan con los filtros.' : 'Tus postulaciones aparecerán aquí.'}
                minHeightClassName="min-h-[320px]"
              />
            </div>
          ) : (
            filtered.map((app) => {
              const actions = app.availableActions ?? [];
              const canEdit = actions.includes('EDIT');
              const canResubmit = actions.includes('RESUBMIT');
              const canWithdraw = actions.includes('WITHDRAW');
              const editLabel = app.status === 'OBSERVED' ? 'Corregir postulación' : 'Editar postulación';

              return (
                <Card key={app.id} className="grid min-w-0 items-center gap-4 border border-[var(--border-default)] p-3 shadow-none sm:grid-cols-[minmax(9rem,1fr)_minmax(0,2fr)] xl:grid-cols-[minmax(12rem,1fr)_minmax(0,2.5fr)_auto]">
                  <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-[var(--radius-md)] bg-[var(--surface-subtle)]">
                    <FileText size={28} aria-hidden="true" className="text-[var(--text-muted)]" />
                    <EventCoverImage editionId={app.eventEditionId ?? undefined} callId={app.callId}
                      className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 space-y-3">
                    <h2 className="break-words text-xl font-extrabold leading-tight [overflow-wrap:anywhere]">{app.title}</h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]">
                      {(app.editionName || app.eventName) && <span className="inline-flex items-center gap-1.5"><Layers size={15} aria-hidden="true" />{app.editionName || app.eventName}</span>}
                      <span className="inline-flex items-center gap-1.5"><Users size={15} aria-hidden="true" />{applicationOriginText(app.originType)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]">
                      <ApplicationStatusBadge status={app.status} size="sm" />
                      <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />{formatDate(app.submittedAt ?? app.createdAt)}</span>
                      <span className="inline-flex items-center gap-1.5"><Users size={15} aria-hidden="true" />{app.memberCount} {app.memberCount === 1 ? 'integrante' : 'integrantes'}</span>
                      <span className="inline-flex items-center gap-1.5"><FileText size={15} aria-hidden="true" />{app.documentCount} {app.documentCount === 1 ? 'documento' : 'documentos'}</span>
                    </div>
                  </div>
                  <div className="application-card-actions flex flex-wrap items-center justify-end gap-2 sm:col-span-2 xl:col-span-1 xl:self-stretch xl:border-l xl:border-[var(--border-default)] xl:pl-4">
                    <Button type="button" variant="navy" size="sm" onClick={() => setDetailTarget(app)}
                      className="mentor-raised-action mentor-raised-action--navy min-h-10 whitespace-nowrap normal-case tracking-normal">
                      Ver detalle
                    </Button>
                    {canEdit && (
                      <Button type="button" variant="navy" size="sm" aria-label={editLabel} title={editLabel}
                        className="mentor-raised-action mentor-raised-action--blue shrink-0 size-10 !p-0" onClick={() => setEditTarget(app)}>
                        <Pencil size={17} aria-hidden="true" />
                      </Button>
                    )}
                    {canWithdraw && (
                      <Button type="button" variant="navy" size="sm" aria-label="Retirar postulación" title="Retirar postulación"
                        className="mentor-raised-action mentor-raised-action--wine shrink-0 size-10 !p-0" onClick={() => setWithdrawTarget(app)}>
                        <Trash2 size={17} aria-hidden="true" />
                      </Button>
                    )}
                    {canResubmit && (
                      <Button type="button" variant="navy" size="sm" aria-label="Reenviar a evaluación" title="Reenviar a evaluación"
                        className="mentor-raised-action mentor-raised-action--navy shrink-0 size-10 !p-0" disabled={apps.isMutating}
                        onClick={() => void handleResubmit(app)}>
                        <RotateCw size={17} aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </section>

        {!apps.isLoading && apps.totalPages > 1 && (
          <div className="flex items-center justify-between gap-[var(--space-3)] pt-[var(--space-2)]">
            <p className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
              Página {apps.page + 1} de {apps.totalPages} · {apps.totalElements} postulaciones
            </p>
            <div className="flex items-center gap-[var(--space-2)]">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={apps.page <= 0}
                onClick={() => apps.setPage((p) => Math.max(0, p - 1))}
                className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft size={14} aria-hidden="true" /> Anterior
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={apps.page >= apps.totalPages - 1}
                onClick={() => apps.setPage((p) => p + 1)}
                className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:cursor-not-allowed disabled:opacity-50"
              >
                Siguiente <ChevronRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </PageWrapper>

      <EditApplicationModal open={Boolean(editTarget)} application={editTarget}
        maxTeamSize={requirements?.maxTeamSize} isSaving={apps.isMutating} onSubmit={handleEdit}
        onOpenChange={(open) => { if (!open) setEditTarget(null); }} />

      <MyApplicationDetailModal
        open={detailTarget !== null}
        onOpenChange={(open) => { if (!open) setDetailTarget(null); }}
        application={detailTarget}
        getDetail={apps.getDetail}
      />

      <ConfirmationModal
        open={withdrawTarget !== null}
        title="Retirar postulación"
        description={`¿Seguro que deseas retirar "${withdrawTarget?.title ?? ''}"? Quedará fuera del proceso de evaluación.`}
        confirmLabel="Retirar"
        raised
        variant="danger"
        isConfirming={apps.isMutating}
        onOpenChange={(open) => { if (!open) setWithdrawTarget(null); }}
        onConfirm={handleWithdraw}
      />
    </>
  );
}

export default MyApplicationsPage;
