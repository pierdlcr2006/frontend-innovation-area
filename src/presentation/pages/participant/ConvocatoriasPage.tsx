import { EventCoverImage } from '@presentation/components/events/EventCoverImage';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Megaphone, CalendarDays, Inbox } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminDataTableFooter } from '../../components/admin/AdminTable';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { usePublicEventEditions } from '../../hooks/participant/usePublicEventEditions';
import type { PublicEventEditionSearchParams } from '@application/dtos';

const PERIOD_FILTERS = [
  { value: 'all', label: 'Todos los periodos' },
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

const EVENT_TYPE_FILTERS = [
  { value: 'all', label: 'Todos los eventos' },
  { value: 'PITCH_COMPETITION', label: 'Pitch Competition' },
  { value: 'INNOVATION_CHALLENGE', label: 'Innovation Challenge' },
];

const PERIOD_LABELS: Record<string, string> = { MID_YEAR: 'Mitad de año', END_YEAR: 'Fin de año' };
const STATUS_LABELS: Record<string, string> = { DRAFT: 'Borrador', OPEN: 'Abierta', CLOSED: 'Cerrada', ARCHIVED: 'Archivada' };

function eventTypeLabel(type: string): string {
  const found = EVENT_TYPE_FILTERS.find((o) => o.value === type);
  return found ? found.label : type;
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function ConvocatoriasPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<PublicEventEditionSearchParams>({ page: 0, size: 3, sort: 'startDate,asc' });
  const { page, isLoading, error } = usePublicEventEditions(filters);

  const search = filters.search ?? '';
  const setFilter = (patch: Partial<PublicEventEditionSearchParams>) =>
    setFilters((curr) => ({ ...curr, ...patch, page: 0 }));

  const hasActiveFilters = useMemo(
    () => Boolean(filters.search || filters.eventType || filters.period),
    [filters],
  );

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Convocatorias', active: true },
      ]}
      className="pb-20 space-y-6"
    >
      <AdminToolbar
        search={{
          ariaLabel: 'Buscar convocatorias',
          value: search,
          placeholder: 'Buscar convocatoria',
          onChange: (value) => setFilter({ search: value || undefined }),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar por evento',
            value: filters.eventType || 'all',
            placeholder: 'Evento',
            options: EVENT_TYPE_FILTERS,
            onChange: (value) => setFilter({ eventType: value === 'all' ? undefined : value }),
          },
          {
            ariaLabel: 'Filtrar por periodo',
            value: filters.period || 'all',
            placeholder: 'Periodo',
            options: PERIOD_FILTERS,
            onChange: (value) => setFilter({ period: value === 'all' ? undefined : value }),
          },
        ]}
      />

      {error && <FeedbackAlert type="error" message={error} />}

      <section className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <Loading message="Cargando convocatorias..." className="col-span-full" />
        ) : page.content.length === 0 ? (
          <div className="sm:col-span-2 xl:col-span-3">
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title={hasActiveFilters ? 'Sin resultados' : 'No hay convocatorias disponibles'}
              description={hasActiveFilters ? 'No encontramos convocatorias con esos filtros.' : 'Cuando se publiquen convocatorias aparecerán aquí.'}
              minHeightClassName="min-h-[320px]"
            />
          </div>
        ) : (
          page.content.map((edition) => (
            <Card
              key={edition.id}
              onClick={() => navigate(`/convocatorias/${edition.id}`, { state: { edition } })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/convocatorias/${edition.id}`, { state: { edition } }); } }}
              className="flex cursor-pointer flex-col overflow-hidden border-none p-0 shadow-[0px_8px_30px_rgba(30,39,63,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0px_12px_40px_rgba(30,39,63,0.12)] motion-reduce:hover:translate-y-0"
            >
              {/* Placeholder de imagen (provisional) */}
              <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-[var(--color-brand-500)] to-[var(--color-accent-600)]">
                <Megaphone size={34} className="text-[var(--text-inverse)]/80" aria-hidden="true" />
                <EventCoverImage editionId={edition.id} className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-[var(--surface-base)]/90 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-brand-600)]">
                  {eventTypeLabel(edition.event.type)}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-[var(--space-2)] p-[var(--space-4)]">
                <div className="flex items-start justify-between gap-[var(--space-2)]">
                  <h2 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{edition.name}</h2>
                  {edition.status && (
                    <Badge variant="neutral" size="sm" appearance="soft">{STATUS_LABELS[edition.status] ?? edition.status}</Badge>
                  )}
                </div>
                <p className="text-[length:var(--text-sm)] font-bold text-[var(--text-secondary)]">{edition.event.name}</p>
                <p className="mt-auto inline-flex items-center gap-1.5 pt-[var(--space-2)] text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                  <CalendarDays size={13} aria-hidden="true" />
                  {edition.year} · {PERIOD_LABELS[edition.period] ?? edition.period} · {formatDate(edition.startDate)} — {formatDate(edition.endDate)}
                </p>
              </div>
            </Card>
          ))
        )}
      </section>

      {!isLoading && page.totalElements > 0 && (
        <AdminDataTableFooter
          label="convocatorias"
          totalItems={page.totalElements}
          page={page.page}
          size={page.size}
          totalPages={page.totalPages}
          first={page.first}
          last={page.last}
          isLoading={isLoading}
          variant="card"
          onPageChange={(p) => setFilters((curr) => ({ ...curr, page: p }))}
        />
      )}
    </PageWrapper>
  );
}

export default ConvocatoriasPage;
