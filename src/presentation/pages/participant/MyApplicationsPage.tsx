import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Eye, Inbox, FileText, RotateCw, Trash2, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';
import {
  ApplicationStatusBadge,
  applicationOriginText,
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_ORIGIN_OPTIONS,
} from '../../components/admin/AdminStatusBadge';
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
 * habilita (availableActions); editar sigue viviendo en el detalle de la convocatoria.
 */
export function MyApplicationsPage() {
  const apps = useMyApplications();
  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState('all');
  const [detailTarget, setDetailTarget] = useState<ApplicationSummary | null>(null);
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

        <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3">
          {apps.isLoading ? (
            <Loading message="Cargando tus postulaciones..." className="col-span-full" />
          ) : filtered.length === 0 ? (
            <div className="md:col-span-2 xl:col-span-3">
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title={hasActiveFilters ? 'Sin resultados' : 'Aún no tienes postulaciones'}
                description={hasActiveFilters ? 'No encontramos postulaciones que coincidan con los filtros.' : 'Tus postulaciones aparecerán aquí.'}
                minHeightClassName="min-h-[320px]"
              />
            </div>
          ) : (
            filtered.map((app) => (
              <Card
                key={app.id}
                className="flex min-h-[180px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-[var(--space-2)]">
                    <Badge variant="role" size="sm" appearance="soft">{applicationOriginText(app.originType)}</Badge>
                    <ApplicationStatusBadge status={app.status} size="sm" />
                  </div>
                  <h2 className="mt-2 break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{app.title}</h2>
                  {(app.editionName || app.eventName) && (
                    <p className="mt-0.5 truncate text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                      {app.editionName || app.eventName}
                    </p>
                  )}
                  <p className="mt-1.5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1"><CalendarDays size={13} aria-hidden="true" /> {formatDate(app.createdAt)}</span>
                    <span className="inline-flex items-center gap-1"><Users size={13} aria-hidden="true" /> {app.memberCount}</span>
                    <span className="inline-flex items-center gap-1"><FileText size={13} aria-hidden="true" /> {app.documentCount}</span>
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDetailTarget(app)}
                    className="min-h-10 gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] normal-case text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                  >
                    <Eye size={14} aria-hidden="true" /> Ver detalle
                  </Button>
                  {(app.availableActions ?? []).includes('RESUBMIT') && (
                    <Button
                      type="button"
                      variant="navy"
                      size="sm"
                      disabled={apps.isMutating}
                      onClick={() => void handleResubmit(app)}
                      className="min-h-10 gap-1.5 rounded-full px-[var(--space-3)] normal-case"
                    >
                      <RotateCw size={14} aria-hidden="true" /> Reenviar
                    </Button>
                  )}
                  {(app.availableActions ?? []).includes('WITHDRAW') && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setWithdrawTarget(app)}
                      className="min-h-10 gap-1.5 rounded-full border border-[var(--color-danger)]/20 px-[var(--space-3)] normal-case text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
                    >
                      <Trash2 size={14} aria-hidden="true" /> Retirar
                    </Button>
                  )}
                </div>
              </Card>
            ))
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
        variant="danger"
        isConfirming={apps.isMutating}
        onOpenChange={(open) => { if (!open) setWithdrawTarget(null); }}
        onConfirm={handleWithdraw}
      />
    </>
  );
}

export default MyApplicationsPage;
