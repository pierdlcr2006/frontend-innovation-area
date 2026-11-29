import { useMemo, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { CalendarDays, Eye, Inbox, Pencil, Megaphone, Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import type { AdminToolbarFilter } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminDataTable } from '../../components/admin/AdminTable';
import type { AdminDataTableColumn } from '../../components/admin/AdminTable';
import { AdminRowActions } from '../../components/admin/AdminRowActions';
import type { AdminRowAction } from '../../components/admin/AdminRowActions';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { cn } from '@shared/utils';

import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { useEditionScopesMap } from '../../hooks/admin/useEditionScopesMap';
import type { EventEditionListItem } from '@domain';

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

const EVENT_TYPE_LABELS: Record<string, string> = {
  PITCH_COMPETITION: 'Pitch Competition',
  INNOVATION_CHALLENGE: 'Innovation Challenge',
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
  const navigate = useNavigate();
  const location = useLocation();
  const isNarrow = useMediaQuery({ query: '(max-width: 1279px)' }) || isMobile || isTablet;
  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [period, setPeriod] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [feedback, setFeedback] = useState<FeedbackState>(
    (location.state as { feedback?: FeedbackState })?.feedback ?? null
  );

  // Resumen informativo de convocatoria/retos por edición (solo lectura en esta tabla).
  const scopesMap = useEditionScopesMap(editions.editions);

  useEffect(() => {
    if (location.state) {
      window.history.replaceState({}, '');
      editions.reload();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Acciones por edición: solo ver detalle y editar. El resto (estado,
  // convocatorias, retos) vive en la interfaz unificada de gestión.
  const buildActions = (edition: EventEditionListItem): AdminRowAction[] => {
    const editionType = String(edition.event.type).toUpperCase();
    const actions: AdminRowAction[] = [
      { key: 'view', label: 'Ver detalle', icon: <Eye size={15} aria-hidden="true" />, onClick: () => navigate(`/admin/events/editions/${edition.id}/detail`) },
      { key: 'edit', label: 'Editar', icon: <Pencil size={15} aria-hidden="true" />, onClick: () => navigate(`/admin/events/editions/${edition.id}/edit`) },
    ];

    if (editionType === 'PITCH_COMPETITION') {
      actions.push({
        key: 'calls',
        label: 'Ver convocatorias',
        icon: <Megaphone size={15} aria-hidden="true" />,
        onClick: () => navigate(`/admin/events/editions/${edition.id}/calls`),
      });
    } else if (editionType === 'INNOVATION_CHALLENGE') {
      actions.push({
        key: 'challenges',
        label: 'Ver retos',
        icon: <Target size={15} aria-hidden="true" />,
        onClick: () => navigate(`/admin/events/editions/${edition.id}/challenges`),
      });
    }

    return actions;
  };

  const scopeSummary = (edition: EventEditionListItem) => {
    const editionType = String(edition.event.type).toUpperCase();
    const scope = scopesMap.scopes[edition.id];
    if (editionType === 'PITCH_COMPETITION') {
      const count = scope?.calls?.length ?? 0;
      const openCall = scope?.calls?.find((c) => c.status === 'OPEN');
      if (openCall) {
        return (
          <Badge variant="success" size="sm" appearance="soft">
            Abierta
          </Badge>
        );
      }
      return count > 0 ? (
        <Badge variant="neutral" size="sm" appearance="soft">
          {count} conv.
        </Badge>
      ) : (
        <span className="text-xs italic text-[var(--text-muted)]">Sin convocatoria</span>
      );
    }
    if (editionType === 'INNOVATION_CHALLENGE') {
      const count = scope?.challenges.length ?? 0;
      return count > 0
        ? <Badge variant="neutral" size="sm" appearance="soft">{count} reto{count === 1 ? '' : 's'}</Badge>
        : <span className="text-xs italic text-[var(--text-muted)]">Sin retos</span>;
    }
    return <span className="text-xs italic text-[var(--text-muted)]">—</span>;
  };

  const columns: AdminDataTableColumn<EventEditionListItem>[] = [
    {
      key: 'edition',
      header: 'Edición',
      cellClassName: 'min-w-0',
      render: (edition) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-[var(--text-primary)]">{edition.name}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Tipo de evento',
      cellClassName: 'min-w-0',
      render: (edition) => <span className="break-words text-xs font-semibold text-[var(--text-secondary)]">{EVENT_TYPE_LABELS[String(edition.event.type).toUpperCase()] ?? edition.event.type}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (edition) => <Badge variant="neutral" size="sm" appearance="soft">{STATUS_LABELS[edition.status] ?? edition.status}</Badge>,
    },
    {
      key: 'startDate',
      header: 'Inicio',
      render: (edition) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <CalendarDays size={13} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          {formatDate(edition.startDate)}
        </span>
      ),
    },
    {
      key: 'endDate',
      header: 'Fin',
      render: (edition) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <CalendarDays size={13} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          {formatDate(edition.endDate)}
        </span>
      ),
    },
    {
      key: 'scope',
      header: 'Conv. / Retos',
      headerClassName: 'text-center',
      cellClassName: 'flex justify-center',
      render: (edition) => scopeSummary(edition),
    },
    {
      key: 'actions',
      header: 'Acciones',
      headerClassName: 'text-right',
      cellClassName: 'flex justify-end',
      render: (edition) => <AdminRowActions raised align="end" actions={buildActions(edition)} />,
    },
  ];

  const renderCompactItem = (edition: EventEditionListItem) => (
    <Card className={cn('space-y-3 border border-[var(--border-subtle)] bg-[var(--surface-base)] p-5', isPast(edition) && 'opacity-75')}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words text-base font-black text-[var(--text-primary)]">{edition.name}</h3>
        </div>
        <Badge variant="neutral" size="sm" appearance="soft">{STATUS_LABELS[edition.status] ?? edition.status}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2 text-xs font-bold text-[var(--text-muted)]">
        <span>{EVENT_TYPE_LABELS[String(edition.event.type).toUpperCase()] ?? edition.event.type}</span>
        <span>· {edition.year} · {PERIOD_LABELS[edition.period] ?? edition.period}</span>
        {scopeSummary(edition)}
      </div>
      <div className="border-t border-[var(--border-subtle)] pt-3">
        <AdminRowActions raised align="center" actions={buildActions(edition)} />
      </div>
    </Card>
  );

  const emptyState = (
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
  );

  return (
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
          placeholder: 'Buscar ediciones',
          onChange: setSearch,
        }}
        filters={filters}
        actionLabel="Crear edición"
        actionClassName="mentor-raised-action mentor-raised-action--navy"
        separateFilters
        onAction={() => navigate('/admin/events/editions/new')}
        actionDisabled={editions.isLoading || editions.events.length === 0}
      />

      {editions.error && <FeedbackAlert type="error" message={editions.error} />}

      <AdminDataTable
        cardClassName="admin-list-table--raised"
        items={filteredEditions}
        columns={columns}
        getRowKey={(edition) => edition.id}
        gridTemplateColumns="minmax(0,1.8fr) 150px 110px 130px 130px 130px 160px"
        rowClassName={(edition) => (isPast(edition) ? 'opacity-75' : '')}
        isCompact={isNarrow}
        renderCompactItem={renderCompactItem}
        isLoading={editions.isLoading}
        emptyState={emptyState}
      />
    </PageWrapper>
  );
}

export default AdminEventEditionsPage;
