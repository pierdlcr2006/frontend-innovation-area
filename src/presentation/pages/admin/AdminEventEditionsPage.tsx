import { useMemo, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { CalendarDays, Eye, Inbox, SlidersHorizontal, Megaphone, Target, ListChecks, Pencil } from 'lucide-react';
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
import { EventEditionFormModal } from '../../components/admin/EventEditionFormModal';
import { EventEditionDetailModal } from '../../components/admin/EventEditionDetailModal';
import { EventEditionStatusModal } from '../../components/admin/EventEditionStatusModal';
import { CreateCallModal } from '../../components/admin/CreateCallModal';
import { CreateChallengeModal } from '../../components/admin/CreateChallengeModal';
import { CallManageModal } from '../../components/admin/CallManageModal';
import { ChallengeListModal } from '../../components/admin/ChallengeListModal';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { useEditionScopesMap } from '../../hooks/admin/useEditionScopesMap';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { EventEditionListItem } from '@domain';
import type { CreateEventEditionPayload, UpdateEventEditionPayload, CreateCallPayload, CreateChallengePayload } from '@application/dtos';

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
  const isNarrow = useMediaQuery({ query: '(max-width: 1279px)' }) || isMobile || isTablet;
  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [period, setPeriod] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [editionModal, setEditionModal] = useState<{ initialData: EventEditionListItem | null } | null>(null);
  const [detailEdition, setDetailEdition] = useState<EventEditionListItem | null>(null);
  const [statusEdition, setStatusEdition] = useState<EventEditionListItem | null>(null);
  // Gestión de convocatorias (calls) y retos (challenges) por edición.
  const scopesMap = useEditionScopesMap(editions.editions);
  const [createCallEdition, setCreateCallEdition] = useState<EventEditionListItem | null>(null);
  const [manageCallEdition, setManageCallEdition] = useState<EventEditionListItem | null>(null);
  const [createChallengeEdition, setCreateChallengeEdition] = useState<EventEditionListItem | null>(null);
  const [challengeListEdition, setChallengeListEdition] = useState<EventEditionListItem | null>(null);
  const [isScopeMutating, setIsScopeMutating] = useState(false);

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

  const handleSubmitEdition = async (
    eventId: string,
    payload: CreateEventEditionPayload | UpdateEventEditionPayload,
    editionId?: string,
  ) => {
    try {
      const saved = editionId
        ? await editions.updateEdition(eventId, editionId, payload as UpdateEventEditionPayload)
        : await editions.createEdition(eventId, payload as CreateEventEditionPayload);
      setFeedback({ type: 'success', message: editionId ? 'Edición actualizada correctamente.' : 'Edición creada correctamente.' });
      return saved;
    } catch (error) {
      setEditionModal(null);
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, editionId ? 'No se pudo actualizar la edición. Intenta de nuevo.' : 'No se pudo crear la edición. Intenta de nuevo.');
      setFeedback({ type: 'error', message });
      return null;
    }
  };

  const handleCreateCall = async (payload: CreateCallPayload) => {
    if (!createCallEdition) return null;
    setIsScopeMutating(true);
    try {
      const created = await container.events.createCall.execute(createCallEdition.id, payload);
      await scopesMap.refreshOne(createCallEdition);
      setFeedback({ type: 'success', message: 'Convocatoria creada como borrador. Ábrela para recibir postulaciones.' });
      return created;
    } catch (error) {
      setCreateCallEdition(null);
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, 'No se pudo crear la convocatoria.');
      setFeedback({ type: 'error', message });
      return null;
    } finally {
      setIsScopeMutating(false);
    }
  };

  const handleCreateChallenge = async (payload: CreateChallengePayload) => {
    if (!createChallengeEdition) return null;
    setIsScopeMutating(true);
    try {
      const created = await container.events.createChallenge.execute(createChallengeEdition.id, payload);
      await scopesMap.refreshOne(createChallengeEdition);
      setFeedback({ type: 'success', message: 'Reto creado como borrador. Ábrelo desde "Lista de retos".' });
      return created;
    } catch (error) {
      setCreateChallengeEdition(null);
      const message = error instanceof ApiClientError && error.message
        ? error.message
        : translateApiError(error, 'No se pudo crear el reto.');
      setFeedback({ type: 'error', message });
      return null;
    } finally {
      setIsScopeMutating(false);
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

  // Acciones por edición: ver/editar estado + gestión de convocatoria (pitch) o retos (innovation).
  const buildActions = (edition: EventEditionListItem): AdminRowAction[] => {
    const editionType = String(edition.event.type).toUpperCase();
    const isPitch = editionType === 'PITCH_COMPETITION';
    const isChallengeType = editionType === 'INNOVATION_CHALLENGE';
    const scope = scopesMap.scopes[edition.id];
    const hasCall = Boolean(scope?.call);
    const challengeCount = scope?.challenges.length ?? 0;

    const isDraft = edition.status === 'DRAFT';

    const actions: AdminRowAction[] = [
      { key: 'view', label: 'Ver detalle', icon: <Eye size={15} aria-hidden="true" />, onClick: () => setDetailEdition(edition) },
      {
        key: 'edit',
        label: 'Editar edición',
        icon: <Pencil size={15} aria-hidden="true" />,
        disabled: !isDraft,
        tooltip: isDraft ? 'Editar edición' : 'Solo se puede editar en Borrador',
        onClick: () => setEditionModal({ initialData: edition }),
      },
      { key: 'status', label: 'Editar estado', icon: <SlidersHorizontal size={15} aria-hidden="true" />, onClick: () => setStatusEdition(edition) },
    ];

    if (isPitch) {
      actions.push({
        key: 'call',
        label: 'Crear convocatoria',
        icon: <Megaphone size={15} aria-hidden="true" />,
        disabled: hasCall,
        tooltip: hasCall ? 'Ya existe una convocatoria' : 'Crear convocatoria',
        onClick: () => setCreateCallEdition(edition),
      });
      if (hasCall) {
        actions.push({ key: 'manageCall', label: 'Gestionar convocatoria', icon: <SlidersHorizontal size={15} aria-hidden="true" />, onClick: () => setManageCallEdition(edition) });
      }
    }

    if (isChallengeType) {
      actions.push({ key: 'addChallenge', label: 'Añadir reto', icon: <Target size={15} aria-hidden="true" />, onClick: () => setCreateChallengeEdition(edition) });
      if (challengeCount > 0) {
        actions.push({ key: 'listChallenges', label: `Lista de retos (${challengeCount})`, icon: <ListChecks size={15} aria-hidden="true" />, onClick: () => setChallengeListEdition(edition) });
      }
    }

    return actions;
  };

  const scopeSummary = (edition: EventEditionListItem) => {
    const editionType = String(edition.event.type).toUpperCase();
    const scope = scopesMap.scopes[edition.id];
    if (editionType === 'PITCH_COMPETITION') {
      return scope?.call
        ? <Badge variant="neutral" size="sm" appearance="soft">Convocatoria: {STATUS_LABELS[scope.call.status] ?? scope.call.status}</Badge>
        : <span className="text-xs italic text-[var(--text-muted)]">Sin convocatoria</span>;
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
      render: (edition) => <AdminRowActions align="end" actions={buildActions(edition)} />,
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
        <AdminRowActions align="center" actions={buildActions(edition)} />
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
          onAction={() => setEditionModal({ initialData: null })}
          actionDisabled={editions.isLoading || editions.events.length === 0}
        />

        {editions.error && <FeedbackAlert type="error" message={editions.error} />}

        <AdminDataTable
          items={filteredEditions}
          columns={columns}
          getRowKey={(edition) => edition.id}
          gridTemplateColumns="minmax(0,1.8fr) 150px 110px 130px 130px 130px 200px"
          rowClassName={(edition) => (isPast(edition) ? 'opacity-75' : '')}
          isCompact={isNarrow}
          renderCompactItem={renderCompactItem}
          isLoading={editions.isLoading}
          emptyState={emptyState}
        />
      </PageWrapper>

      <EventEditionFormModal
        open={editionModal !== null}
        onOpenChange={(open) => { if (!open) setEditionModal(null); }}
        events={editions.events}
        initialData={editionModal?.initialData ?? null}
        isSaving={editions.isMutating}
        onSubmit={handleSubmitEdition}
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

      <CreateCallModal
        open={createCallEdition !== null}
        onOpenChange={(open) => { if (!open) setCreateCallEdition(null); }}
        isSaving={isScopeMutating}
        onSubmit={handleCreateCall}
      />

      <CallManageModal
        open={manageCallEdition !== null}
        onOpenChange={(open) => { if (!open) setManageCallEdition(null); }}
        editionId={manageCallEdition?.id ?? null}
        editionName={manageCallEdition?.name}
        onChanged={() => { if (manageCallEdition) void scopesMap.refreshOne(manageCallEdition); }}
      />

      <CreateChallengeModal
        open={createChallengeEdition !== null}
        onOpenChange={(open) => { if (!open) setCreateChallengeEdition(null); }}
        isSaving={isScopeMutating}
        onSubmit={handleCreateChallenge}
      />

      <ChallengeListModal
        open={challengeListEdition !== null}
        onOpenChange={(open) => { if (!open) setChallengeListEdition(null); }}
        editionId={challengeListEdition?.id ?? null}
        editionName={challengeListEdition?.name}
        onChanged={() => { if (challengeListEdition) void scopesMap.refreshOne(challengeListEdition); }}
      />
    </>
  );
}

export default AdminEventEditionsPage;
