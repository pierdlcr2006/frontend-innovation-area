/* src/presentation/pages/admin/AdminChallengesPage.tsx */
import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import type { AdminToolbarFilter } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminTable } from '../../components/admin/AdminTable';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useSearchChallenges } from '../../hooks/admin/useSearchChallenges';
import { container } from '@infrastructure/di/container';

const ALL = 'ALL';

const STATUS_FILTER_OPTIONS = [
  { value: ALL, label: 'Todos los estados' },
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierto' },
  { value: 'CLOSED', label: 'Cerrado' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

const PERIOD_FILTER_OPTIONS = [
  { value: ALL, label: 'Todos los periodos' },
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

export function AdminChallengesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [innovationLines, setInnovationLines] = useState<{ code: string; name: string }[]>([]);

  // Recuperar feedback del location state
  useEffect(() => {
    const state = location.state as { feedback?: { type: 'success' | 'error'; message: string } } | null;
    if (state?.feedback) {
      setFeedback(state.feedback);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const {
    challenges,
    totalElements,
    totalPages,
    editions,
    params,
    isLoading,
    error,
    updateFilters,
    changeStatus,
  } = useSearchChallenges();

  // Cargar líneas de innovación para filtros
  useEffect(() => {
    let active = true;
    void container.innovationLines.list.execute().then((lines) => {
      if (active) setInnovationLines(lines);
    });
    return () => {
      active = false;
    };
  }, []);

  const editionOptions = useMemo(() => {
    const filtered = editions.filter((ed) => ed.event.type === 'INNOVATION_CHALLENGE');
    return [{ value: ALL, label: 'Todas las ediciones' }, ...filtered.map((ed) => ({ value: ed.id, label: ed.name }))];
  }, [editions]);

  const lineOptions = useMemo(() => {
    return [{ value: ALL, label: 'Todas las líneas' }, ...innovationLines.map((l) => ({ value: l.code, label: `${l.code} - ${l.name}` }))];
  }, [innovationLines]);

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
      ariaLabel: 'Filtrar por línea de innovación',
      value: params.innovationLineCode ?? ALL,
      placeholder: 'Línea de Innovación',
      options: lineOptions,
      onChange: (val) => updateFilters({ innovationLineCode: val === ALL ? undefined : val }),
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

  const handleStatusChange = async (challengeId: string, nextStatus: any) => {
    try {
      const challenge = challenges.find((ch) => ch.id === challengeId);
      if (!challenge) return;
      await changeStatus(challenge.editionId, challenge.id, nextStatus);
      setFeedback({ type: 'success', message: 'Estado del reto actualizado correctamente.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo actualizar el estado.' });
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Retos', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} />}
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}

      <div className="space-y-[var(--space-4)]">
        <AdminToolbar
          search={{
            ariaLabel: 'Buscar retos',
            placeholder: 'Buscar retos',
            value: params.search ?? '',
            onChange: (val) => updateFilters({ search: val || undefined }),
          }}
          filters={filters}
          actionLabel="Nuevo reto"
          actionClassName="mentor-raised-action mentor-raised-action--navy"
          separateFilters
          onAction={() => navigate('/admin/challenges/new')}
        />

        <AdminTable
          type="challenges"
          items={challenges}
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
          onEdit={(challenge) => navigate(`/admin/challenges/${challenge.editionId}/${challenge.id}/edit`)}
          onStatusChange={handleStatusChange}
          emptyState={
            <AdminEmptyState
              icon={<Target size={40} className="text-[var(--text-muted)]" />}
              title="No se encontraron retos"
              description="Intenta cambiar los filtros de búsqueda o crea un nuevo reto de innovación."
              action={
                <Button type="button" variant="navy" onClick={() => navigate('/admin/challenges/new')} className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)]">
                  Crear reto
                </Button>
              }
            />
          }
        />
      </div>
    </PageWrapper>
  );
}
