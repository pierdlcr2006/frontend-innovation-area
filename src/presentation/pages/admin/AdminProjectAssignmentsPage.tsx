import { useEffect, useState } from 'react';
import { Users, ClipboardList, FolderKanban } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { AdminProjectTeamAssignmentModal } from '../../components/admin/AdminProjectTeamAssignmentModal';
import { AdminProjectTeamViewModal } from '../../components/admin/AdminProjectTeamViewModal';
import { AdminProjectTimelineModal } from '../../components/admin/AdminProjectTimelineModal';
import type { AdminProjectSummary } from '@domain';
import type { AdminProjectSearchParams } from '@application/dtos';

const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const INNOVATION_LINES = [
  { value: 'all', label: 'Todas las líneas' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
];

const PROJECT_STATUSES = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Presentado' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'REJECTED', label: 'Rechazado' },
  { value: 'INCUBATION', label: 'En incubación' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

export function AdminProjectAssignmentsPage() {
  const [filters, setFilters] = useState<AdminProjectSearchParams>({
    page: 0,
    size: 8,
    sort: 'createdAt,desc',
  });

  const [assigningProject, setAssigningProject] = useState<AdminProjectSummary | null>(null);
  const [viewingProjectTeam, setViewingProjectTeam] = useState<AdminProjectSummary | null>(null);
  const [viewingProjectTimeline, setViewingProjectTimeline] = useState<AdminProjectSummary | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const projects = useAdminProjects(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleOpenAssignModal = (project: AdminProjectSummary) => {
    setAssigningProject(project);
  };

  const handleOpenViewTeamModal = (project: AdminProjectSummary) => {
    setViewingProjectTeam(project);
  };

  const projectList = projects.page?.content ?? [];

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Asignación de proyectos', active: true },
      ]}
      className="pb-20 space-y-6"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Toolbar for Search and Filtering */}
      <AdminToolbar
        search={{
          ariaLabel: 'Buscar proyectos',
          value: filters.search ?? '',
          placeholder: 'Buscar proyectos por nombre o resumen...',
          onChange: (search) => setFilters((current) => ({ ...current, search, page: 0 })),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar por sede',
            value: filters.campusCode || 'all',
            placeholder: 'Sede',
            options: CAMPUSES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                campusCode: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
          {
            ariaLabel: 'Filtrar por línea',
            value: filters.innovationLineCode || 'all',
            placeholder: 'Línea de innovación',
            options: INNOVATION_LINES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                innovationLineCode: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
          {
            ariaLabel: 'Filtrar por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: PROJECT_STATUSES,
            onChange: (value) =>
              setFilters((current) => ({
                ...current,
                status: value === 'all' ? undefined : value,
                page: 0,
              })),
          },
        ]}
      />

      {/* Grid of Projects */}
      <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {projects.isLoading ? (
          <Loading message="Cargando proyectos..." className="col-span-full py-20" />
        ) : projectList.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 2xl:col-span-4">
            <AdminEmptyState
              icon={<FolderKanban size={24} aria-hidden="true" />}
              title="Sin proyectos encontrados"
              description="Ajusta la búsqueda o los filtros para encontrar un proyecto disponible."
              minHeightClassName="min-h-[320px]"
            />
          </div>
        ) : (
          projectList.map((project) => (
            <Card
              key={project.id}
              className="flex min-h-[200px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0px_12px_40px_rgba(30,39,63,0.12)] motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="line-clamp-2 text-[length:var(--text-lg)] font-black text-[var(--text-primary)] leading-6">
                    {project.name}
                  </h2>
                  <AdminStatusBadge status={project.status} size="sm" />
                </div>

                {project.executiveSummary ? (
                  <p className="mt-2 line-clamp-3 text-[length:var(--text-xs)] font-semibold leading-5 text-[var(--text-muted)]">
                    {project.executiveSummary}
                  </p>
                ) : (
                  <p className="mt-2 text-[length:var(--text-xs)] font-semibold leading-5 text-[var(--text-disabled)] italic">
                    Sin resumen ejecutivo.
                  </p>
                )}

                <div className="mt-[var(--space-3)] flex flex-wrap gap-[var(--space-2)]">
                  {project.campusCode && (
                    <Badge variant="neutral" size="sm" appearance="soft">
                      {project.campusCode}
                    </Badge>
                  )}
                  {project.innovationLineId && (
                    <Badge variant="neutral" size="sm" appearance="soft">
                      Línea: {project.innovationLineId.slice(0, 8)}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Card Actions */}
              <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)] border-t border-[var(--border-subtle)]">
                <Button
                  type="button"
                  variant="navy"
                  size="sm"
                  onClick={() => handleOpenAssignModal(project)}
                  className="min-h-11 px-[var(--space-4)] normal-case tracking-normal font-semibold flex-1 justify-center"
                >
                  Asignar grupo
                </Button>

                {/* Team Details Action */}
                <span className="group/tooltip relative inline-flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenViewTeamModal(project)}
                    aria-label={`Ver equipo de ${project.name}`}
                    className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                  >
                    <Users size={16} aria-hidden="true" />
                  </Button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-[calc(100%+var(--space-2))] left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-full bg-[var(--color-brand-500)] px-[var(--space-3)] py-[var(--space-1)] text-[9px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)] opacity-0 shadow-[var(--shadow-card)] transition-opacity duration-150 after:absolute after:bottom-[-2px] after:left-1/2 after:-translate-x-1/2 after:h-[6px] after:w-[6px] after:rotate-45 after:bg-[var(--color-brand-500)] group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100"
                  >
                    Equipo
                  </span>
                </span>

                {/* Timeline Action */}
                <span className="group/tooltip relative inline-flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewingProjectTimeline(project)}
                    aria-label={`Timeline del proyecto ${project.name}`}
                    className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                  >
                    <ClipboardList size={16} aria-hidden="true" />
                  </Button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-[calc(100%+var(--space-2))] left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-full bg-[var(--color-brand-500)] px-[var(--space-3)] py-[var(--space-1)] text-[9px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)] opacity-0 shadow-[var(--shadow-card)] transition-opacity duration-150 after:absolute after:bottom-[-2px] after:left-1/2 after:-translate-x-1/2 after:h-[6px] after:w-[6px] after:rotate-45 after:bg-[var(--color-brand-500)] group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100"
                  >
                    Timeline
                  </span>
                </span>
              </div>
            </Card>
          ))
        )}
      </section>

      {/* Pagination Footer */}
      <div className="flex flex-col gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
          {projects.page?.totalElements != null ? `${projects.page.totalElements} proyectos` : 'Cargando proyectos'}
        </p>
        <div className="flex gap-[var(--space-2)]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={projects.page?.first ?? true}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: Math.max((current.page ?? 0) - 1, 0),
              }))
            }
            className="min-h-11 px-4 normal-case tracking-normal"
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={projects.page?.last ?? true}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: (current.page ?? 0) + 1,
              }))
            }
            className="min-h-11 px-4 normal-case tracking-normal"
          >
            Siguiente
          </Button>
        </div>
      </div>

      {/* Team Assignment Modal */}
      <AdminProjectTeamAssignmentModal
        open={Boolean(assigningProject)}
        onOpenChange={(open) => {
          if (!open) {
            setAssigningProject(null);
            projects.reload(); // Reload projects on modal close to reflect assignments
          }
        }}
        project={assigningProject}
      />

      {/* Team Detail View Modal */}
      <AdminProjectTeamViewModal
        open={Boolean(viewingProjectTeam)}
        onOpenChange={(open) => {
          if (!open) {
            setViewingProjectTeam(null);
            projects.reload(); // Reload on close to reflect unassignments
          }
        }}
        project={viewingProjectTeam}
      />

      {/* Project Timeline Modal */}
      <AdminProjectTimelineModal
        open={Boolean(viewingProjectTimeline)}
        onOpenChange={(open) => {
          if (!open) setViewingProjectTimeline(null);
        }}
        project={viewingProjectTimeline}
      />
    </PageWrapper>
  );
}
export default AdminProjectAssignmentsPage;
