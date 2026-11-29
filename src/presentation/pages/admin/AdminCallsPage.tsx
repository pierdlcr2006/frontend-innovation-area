/* src/presentation/pages/admin/AdminCallsPage.tsx */
import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import type { AdminToolbarFilter } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminTable } from '../../components/admin/AdminTable';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useSearchCalls } from '../../hooks/admin/useSearchCalls';
import type { EventCallSummary } from '@domain';

const ALL = 'ALL';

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

export function AdminCallsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Recuperar feedback del location state
  useEffect(() => {
    const state = location.state as { feedback?: { type: 'success' | 'error'; message: string } } | null;
    if (state?.feedback) {
      setFeedback(state.feedback);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const {
    calls,
    totalElements,
    totalPages,
    editions,
    params,
    isLoading,
    error,
    updateFilters,
    changeStatus,
  } = useSearchCalls();

  const editionOptions = useMemo(() => {
    const filtered = editions.filter((ed) => ed.event.type === 'PITCH_COMPETITION');
    return [{ value: ALL, label: 'Todas las ediciones' }, ...filtered.map((ed) => ({ value: ed.id, label: ed.name }))];
  }, [editions]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(editions.map((e) => e.year).filter(Boolean))).sort((a, b) => b - a);
    return [{ value: ALL, label: 'Todos los años' }, ...years.map((y) => ({ value: String(y), label: String(y) }))];
  }, [editions]);

  const filters: AdminToolbarFilter[] = [
    {
      ariaLabel: 'Filtrar por edición',
      value: params.editionId ?? ALL,
      placeholder: 'Edición',
      options: editionOptions,
      onChange: (val) => updateFilters({ editionId: val === ALL ? undefined : val }),
    },
    {
      ariaLabel: 'Filtrar por estado',
      value: params.status ?? ALL,
      placeholder: 'Estado',
      options: STATUS_FILTER_OPTIONS,
      onChange: (val) => updateFilters({ status: val === ALL ? undefined : val }),
    },
    {
      ariaLabel: 'Filtrar por periodo',
      value: params.period ?? ALL,
      placeholder: 'Periodo',
      options: PERIOD_FILTER_OPTIONS,
      onChange: (val) => updateFilters({ period: val === ALL ? undefined : val }),
    },
    {
      ariaLabel: 'Filtrar por año',
      value: params.year ? String(params.year) : ALL,
      placeholder: 'Año',
      options: yearOptions,
      onChange: (val) => updateFilters({ year: val === ALL ? undefined : Number(val) }),
    },
  ];

  const handleEdit = (call: EventCallSummary) => {
    navigate(`/admin/calls/${call.id}/edit`, { state: { call } });
  };

  const handleStatusChange = async (callId: string, nextStatus: any) => {
    try {
      const call = calls.find((c) => c.id === callId);
      if (!call) return;
      await changeStatus(call.editionId, call.id, nextStatus);
      setFeedback({ type: 'success', message: 'Estado de convocatoria actualizado correctamente.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo actualizar el estado.' });
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Convocatorias', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} />}
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}

      <div className="space-y-[var(--space-4)]">
        <AdminToolbar
          search={{
            ariaLabel: 'Buscar convocatorias',
            placeholder: 'Buscar convocatorias',
            value: params.search ?? '',
            onChange: (val) => updateFilters({ search: val || undefined }),
          }}
          filters={filters}
          actionLabel="Nueva convocatoria"
          actionClassName="mentor-raised-action mentor-raised-action--navy"
          separateFilters
          onAction={() => navigate('/admin/calls/new')}
        />

        <AdminTable
          type="calls"
          items={calls}
          isLoading={isLoading}
          isCompact={false}
          pageInfo={{
            totalElements,
            totalPages,
            page: params.page ?? 0,
            size: params.size ?? 20,
            first: (params.page ?? 0) === 0,
            last: (params.page ?? 0) >= totalPages - 1,
          }}
          onPageChange={(page) => updateFilters({ page })}
          onEdit={handleEdit}
          onStatusChange={handleStatusChange}
          emptyState={
            <AdminEmptyState
              icon={<Megaphone size={40} className="text-[var(--text-muted)]" />}
              title="No se encontraron convocatorias"
              description="Intenta cambiar los filtros de búsqueda o crea una nueva convocatoria para comenzar."
              action={
                <Button type="button" variant="navy" onClick={() => navigate('/admin/calls/new')} className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)]">
                  Crear convocatoria
                </Button>
              }
            />
          }
        />
      </div>
    </PageWrapper>
  );
}
