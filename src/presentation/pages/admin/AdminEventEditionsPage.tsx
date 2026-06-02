import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Eye, History, Inbox, SlidersHorizontal } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import type { AdminToolbarFilter } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { cn } from '@shared/utils';
import { EventEditionFormModal } from '../../components/admin/EventEditionFormModal';
import { EventEditionDetailModal } from '../../components/admin/EventEditionDetailModal';
import { EventEditionStatusModal } from '../../components/admin/EventEditionStatusModal';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { EventEditionListItem } from '@domain';
import type { CreateEventEditionPayload } from '@application/dtos';

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

const ALL = 'ALL';
const START_OF_TODAY = new Date(new Date().setHours(0, 0, 0, 0)).getTime();

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  OPEN: 'Abierta',
  CLOSED: 'Cerrada',
  ARCHIVED: 'Archivada',
};

const PERIOD_LABELS: Record<string, string> = {
  MID_YEAR: 'Mitad de año',
  END_YEAR: 'Fin de año',
};

const STATUS_FILTER_OPTIONS = [
  { value: ALL, label: 'Todos los estados' },
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierta' },
  { value: 'CLOSED', label: 'Cerrada' },
  { value: 'ARCHIVED', label: 'Archivada' },
];

const PERIOD_FILTER_OPTIONS = [
  { value: ALL, label: 'Todos los periodos' },
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

// Una edición es pasada si su fecha de fin es anterior a hoy.
function isPast(edition: EventEditionListItem): boolean {
  const end = edition.endDate ? new Date(edition.endDate).getTime() : NaN;
  return !Number.isNaN(end) && end < START_OF_TODAY;
}

export function AdminEventEditionsPage() {
  const editions = useEventEditions();
  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [period, setPeriod] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [detailEdition, setDetailEdition] = useState<EventEditionListItem | null>(null);
  const [statusEdition, setStatusEdition] = useState<EventEditionListItem | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Opciones de tipo y año derivadas de las ediciones cargadas.
  const typeOptions = useMemo(() => {
    const types = Array.from(new Set(editions.editions.map((e) => e.event.type).filter(Boolean))).sort();
    return [{ value: ALL, label: 'Todos los tipos' }, ...types.map((t) => ({ value: t, label: t }))];
  }, [editions.editions]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(editions.editions.map((e) => e.year).filter(Boolean))).sort((a, b) => b - a);
    return [{ value: ALL, label: 'Todos los años' }, ...years.map((y) => ({ value: String(y), label: String(y) }))];
  }, [editions.editions]);

  const filters: AdminToolbarFilter[] = [
    {
      ariaLabel: 'Filtrar por tipo de evento',
      value: eventType,
      placeholder: 'Tipo',
      options: typeOptions,
      onChange: setEventType,
    },
    {
      ariaLabel: 'Filtrar por estado',
      value: status,
      placeholder: 'Estado',
      options: STATUS_FILTER_OPTIONS,
      onChange: setStatus,
    },
    {
      ariaLabel: 'Filtrar por periodo',
      value: period,
      placeholder: 'Periodo',
      options: PERIOD_FILTER_OPTIONS,
      onChange: setPeriod,
    },
    {
      ariaLabel: 'Filtrar por año',
      value: year,
      placeholder: 'Año',
      options: yearOptions,
      onChange: setYear,
    },
  ];

  const filteredEditions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return editions.editions.filter((edition) => {
      if (eventType !== ALL && edition.event.type !== eventType) return false;
      if (status !== ALL && edition.status !== status) return false;
      if (period !== ALL && edition.period !== period) return false;
      if (year !== ALL && String(edition.year) !== year) return false;
      if (term) {
        const matches = edition.name.toLowerCase().includes(term)
          || edition.event.name.toLowerCase().includes(term)
          || edition.event.type.toLowerCase().includes(term)
          || edition.status.toLowerCase().includes(term);
        if (!matches) return false;
      }
      return true;
    });
  }, [editions.editions, search, eventType, status, period, year]);

  const hasActiveFilters = Boolean(search.trim()) || eventType !== ALL || status !== ALL || period !== ALL || year !== ALL;

  const handleCreateEdition = async (eventId: string, payload: CreateEventEditionPayload) => {
    try {
      const created = await editions.createEdition(eventId, payload);
      setFeedback({ type: 'success', message: 'Edición creada correctamente.' });
      return created;
    } catch (error) {
      setIsCreateOpen(false);
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, 'No se pudo crear la edición. Intenta de nuevo.');
      setFeedback({ type: 'error', message });
      return null;
    }
  };

  const handleChangeStatus = async (newStatus: string) => {
    if (!statusEdition) return null;
    try {
      const updated = await editions.changeStatus(statusEdition.event.id, statusEdition.id, newStatus);
      setFeedback({ type: 'success', message: 'Estado de la edición actualizado.' });
      return updated;
    } catch (error) {
      setStatusEdition(null);
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, 'No se pudo actualizar el estado. Intenta de nuevo.');
      setFeedback({ type: 'error', message });
      return null;
    }
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', active: true },
        ]}
        className="pb-20 space-y-6"
      >
        {feedback && (
          <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
        )}

        <AdminToolbar
          search={{
            ariaLabel: 'Buscar ediciones',
            value: search,
            placeholder: 'Buscar por evento, edición o estado',
            onChange: setSearch,
          }}
          filters={filters}
          actionLabel="Crear edición"
          onAction={() => setIsCreateOpen(true)}
          actionDisabled={editions.isLoading || editions.events.length === 0}
        />

        {editions.error && <FeedbackAlert type="error" message={editions.error} />}

        <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {editions.isLoading ? (
            <Loading message="Cargando ediciones..." className="col-span-full" />
          ) : filteredEditions.length === 0 ? (
            <div className="md:col-span-2 xl:col-span-3 2xl:col-span-4">
              <AdminEmptyState
                icon={<Inbox size={24} aria-hidden="true" />}
                title={hasActiveFilters ? 'Sin resultados' : 'Sin ediciones registradas'}
                description={
                  hasActiveFilters
                    ? 'No encontramos ediciones que coincidan con los filtros aplicados.'
                    : 'Crea una edición con el botón "Crear edición" para empezar.'
                }
                minHeightClassName="min-h-[320px]"
              />
            </div>
          ) : (
            filteredEditions.map((edition) => {
              const past = isPast(edition);

              return (
                <Card
                  key={edition.id}
                  className={cn(
                    'flex min-h-[180px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] transition-all hover:-translate-y-0.5 hover:shadow-[0px_12px_40px_rgba(30,39,63,0.12)] motion-reduce:hover:translate-y-0',
                    past
                      ? 'bg-[var(--surface-subtle)] opacity-75 shadow-[inset_0_0_0_1px_var(--border-subtle)] grayscale-[0.35] hover:opacity-100'
                      : 'shadow-[0px_8px_30px_rgba(30,39,63,0.06)]',
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-end gap-[var(--space-2)]">
                      {past && (
                        <span className="mr-auto inline-flex items-center gap-1 rounded-full bg-[var(--color-neutral-bg)] px-2 py-0.5 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                          <History size={11} aria-hidden="true" />
                          Pasada
                        </span>
                      )}
                      {edition.status && (
                        <Badge variant="neutral" size="sm" appearance="soft">{STATUS_LABELS[edition.status] ?? edition.status}</Badge>
                      )}
                    </div>
                    <h2 className="mt-2 break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">
                      {edition.event.name}
                    </h2>
                    <p className="mt-1 break-words text-[length:var(--text-sm)] font-bold text-[var(--text-secondary)]">
                      {edition.name}
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                      <CalendarDays size={13} aria-hidden="true" />
                      {edition.year} · {PERIOD_LABELS[edition.period] ?? edition.period} · {formatDate(edition.startDate)} — {formatDate(edition.endDate)}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)]">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailEdition(edition)}
                      className="min-h-11 gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-4)] normal-case tracking-normal text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                    >
                      <Eye size={15} aria-hidden="true" />
                      Ver detalle
                    </Button>
                    <Button
                      type="button"
                      variant="navy"
                      size="sm"
                      onClick={() => setStatusEdition(edition)}
                      className="min-h-11 gap-2 px-[var(--space-4)] normal-case tracking-normal"
                    >
                      <SlidersHorizontal size={15} aria-hidden="true" />
                      Editar estado
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </section>
      </PageWrapper>

      <EventEditionFormModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        events={editions.events}
        isSaving={editions.isMutating}
        onSubmit={handleCreateEdition}
      />

      <EventEditionDetailModal
        open={detailEdition !== null}
        onOpenChange={(open) => {
          if (!open) setDetailEdition(null);
        }}
        edition={detailEdition}
      />

      <EventEditionStatusModal
        open={statusEdition !== null}
        onOpenChange={(open) => {
          if (!open) setStatusEdition(null);
        }}
        edition={statusEdition}
        isSaving={editions.isMutating}
        onSubmit={handleChangeStatus}
      />
    </>
  );
}

export default AdminEventEditionsPage;
