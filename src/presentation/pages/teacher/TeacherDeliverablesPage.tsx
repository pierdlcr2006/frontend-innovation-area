import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ClipboardCheck, Search } from 'lucide-react';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { AdminDataTableFooter } from '@presentation/components/admin/AdminTable';
import { MentorDeliverableCard } from '@presentation/components/teacher/MentorDeliverableCard';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { useMentorDashboardCover, useMentorProjects } from '@presentation/hooks/teacher/useMentorOverview';
import { useProjectDeliverables } from '@presentation/hooks/teacher/useProjectDeliverables';
import { readTeacherRecordId, useFocusTeacherRecord } from '@presentation/hooks/teacher/useTeacherRecordLink';
import type { DeliverableStatus } from '@domain';
import { cn } from '@shared/utils';
import { mentorCardGrid, mentorCardGridWide } from '@presentation/components/teacher/mentorCardGrid';

const pageSizes = [4, 8, 12];
const deliverableStatuses: { value: DeliverableStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todos los estados' },
  { value: 'PENDING', label: 'Sin entregar' },
  { value: 'SUBMITTED', label: 'Por evaluar' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'CHANGES_REQUESTED', label: 'Requiere cambios' },
];

export function TeacherDeliverablesPage() {
  const { projects, isLoading: loadingProjects } = useMentorProjects();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const linkedProjectId = readTeacherRecordId(params, 'projectId');
  const linkedDeliverableId = readTeacherRecordId(params, 'deliverableId');
  const linkedProject = projects.find((project) => project.projectId === linkedProjectId);
  const [selected, setSelected] = useState('');
  const project = projects.find((item) => item.projectId === selected) ?? linkedProject ?? projects[0];
  const projectId = project?.projectId ?? null;
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<DeliverableStatus | 'ALL'>('ALL');
  const [page, setPage] = useState<number | null>(null);
  const [size, setSize] = useState(pageSizes[0]);
  const hasFilters = Boolean(query) || status !== 'ALL';
  const containing = page === null && !hasFilters && linkedProject?.projectId === projectId ? linkedDeliverableId : null;
  const { deliverables, pagination, isLoading, error } = useProjectDeliverables(projectId, {
    q: query || undefined,
    status: status === 'ALL' ? undefined : status,
    page: page ?? 0,
    size,
    containing: containing ?? undefined,
  });
  const cover = useMentorDashboardCover(projectId ?? undefined, Boolean(projectId));
  const linkedDeliverable = containing && deliverables.some((item) => item.id === containing);
  useFocusTeacherRecord(linkedDeliverable ? `mentor-deliverable-${linkedDeliverableId}` : null);
  const evaluationRecorded = location.state?.evaluationRecorded === true;
  const issue = error ?? (page === null && !hasFilters && !loadingProjects && !isLoading && linkedDeliverableId && !linkedDeliverable
    ? 'El entregable enlazado ya no está disponible.' : null);
  const alert = issue ? { type: 'error' as const, message: issue } : null;

  return (
    <PageWrapper
      animateEntrance={false}
      className="@container min-h-full max-w-none bg-[var(--sidebar-bg)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Entregables', active: true }]}
    >
      {alert && <FeedbackAlert type={alert.type} message={alert.message} />}
      {evaluationRecorded && (
        <FeedbackAlert type="success" message="Evaluación registrada."
          onDismiss={() => navigate(location.pathname + location.search, { replace: true, state: null })}
        />
      )}
      {project && (
        <form
          aria-label="Filtros de entregables"
          className="flex w-full flex-wrap items-end gap-[var(--space-3)]"
          onSubmit={(event) => { event.preventDefault(); setQuery(searchInput.trim()); setPage(0); }}
        >
          {projects.length > 1 && (
            <AdminSelectField label="Proyecto" className="flex w-full flex-col gap-1.5 space-y-0 sm:w-60" value={projectId ?? ''}
              options={projects.map((p) => ({ value: p.projectId, label: p.projectName }))}
              onChange={(value) => {
                setSelected(value);
                setPage(0);
                if (linkedProjectId) setParams({}, { replace: true });
              }}
            />
          )}
          <div className="w-full min-w-0 sm:max-w-[34rem] sm:flex-[1_1_20rem]">
            <Input type="search" label="Buscar entregable" labelClassName="block" aria-label="Buscar entregable" placeholder="Nombre del hito o archivo"
              maxLength={120} icon={<Search size={16} aria-hidden="true" />} value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <AdminSelectField label="Estado" className="flex w-full flex-col gap-1.5 space-y-0 sm:w-56" value={status} options={deliverableStatuses}
            onChange={(value) => { setStatus(value); setPage(0); }}
          />
          <Button type="submit" variant="navy" className="mentor-raised-action mentor-raised-action--navy h-[50px] normal-case tracking-normal">
            Buscar
          </Button>
          {(hasFilters || searchInput) && (
            <Button type="button" variant="ghost" className="h-[50px] normal-case tracking-normal"
              onClick={() => { setSearchInput(''); setQuery(''); setStatus('ALL'); setPage(0); }}
            >Limpiar filtros</Button>
          )}
        </form>
      )}
      {loadingProjects || isLoading ? (
        <div role="status" aria-label="Cargando entregables" className={cn(mentorCardGrid, mentorCardGridWide)}>
          <Skeleton aria-hidden="true" className="h-64 w-full motion-reduce:animate-none" />
          <Skeleton aria-hidden="true" className="h-64 w-full motion-reduce:animate-none" />
        </div>
      ) : !project || deliverables.length === 0 ? (
        !error && <AdminEmptyState icon={<ClipboardCheck size={30} />}
          title={hasFilters ? 'Sin resultados' : 'Sin entregables'}
          description={hasFilters ? 'Prueba otra búsqueda o cambia el estado.' : 'Los entregables aparecen por cada hito del cronograma del proyecto que asesoras.'}
        />
      ) : (
        <ul
          role="list"
          aria-label="Entregables del proyecto"
          className={cn(mentorCardGrid, deliverables.length > 1 && mentorCardGridWide)}
        >
          {deliverables.map((item) => (
            <li key={item.id} className="min-w-0">
              <MentorDeliverableCard
                deliverable={item}
                project={project}
                cover={cover}
                linked={item.id === linkedDeliverableId}
                onEvaluate={() => navigate(`/teacher/deliverables/${project.projectId}/${item.id}/evaluate`)}
              />
            </li>
          ))}
        </ul>
      )}
      {pagination && pagination.totalElements > 0 && (
        <AdminDataTableFooter
          label="entregables"
          totalItems={pagination.totalElements}
          page={pagination.page}
          size={pagination.size}
          totalPages={pagination.totalPages}
          first={pagination.first}
          last={pagination.last}
          variant="card"
          pageSizeOptions={pageSizes}
          pageSizeUnit="tarjetas"
          onPageChange={setPage}
          onSizeChange={(value) => { setSize(value); setPage(0); }}
        />
      )}
    </PageWrapper>
  );
}
