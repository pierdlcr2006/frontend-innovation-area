import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { AdminTable } from '../../components/admin/AdminTable';
import { AdminDetailModal } from '../../components/admin/AdminDetailModal';
import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { translateProjectError } from '@shared/errorMessages';
import type { AdminProjectSummary } from '@domain';
import type { AdminProjectSearchParams, CreateProjectPayload, UpdateProjectPayload } from '@application/dtos';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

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

export function AdminProjectsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const linkedProjectId = params.get('projectId');
  const [filters, setFilters] = useState<AdminProjectSearchParams>({
    page: 0,
    size: 5,
    sort: 'createdAt,desc'
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [projectForEdit, setProjectForEdit] = useState<AdminProjectSummary | null>(null);
  const [projectForDetail, setProjectForDetail] = useState<AdminProjectSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  // Proyecto enviado al chat IA: cuando está activo, el contenido principal se
  // reemplaza por la interfaz de chat (en vez de navegar a otra ruta).
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const projects = useAdminProjects(filters);
  const selectProject = projects.selectProject;
  const activeProject = projectForDetail ?? projects.selectedProject;

  useEffect(() => {
    if (!linkedProjectId) return;
    setProjectForDetail(null);
    setIsDetailModalOpen(true);
    void selectProject(linkedProjectId);
  }, [linkedProjectId, selectProject]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    const handleOpenCreateModal = () => {
      projects.clearSelectedProject();
      setIsCreateModalOpen(true);
    };

    const handleCloseCreateModal = () => {
      projects.clearSelectedProject();
      setIsCreateModalOpen(false);
    };

    window.addEventListener('cdi:onboarding:admin-projects-open-create', handleOpenCreateModal);
    window.addEventListener('cdi:onboarding:admin-projects-close-create', handleCloseCreateModal);
    return () => {
      window.removeEventListener('cdi:onboarding:admin-projects-open-create', handleOpenCreateModal);
      window.removeEventListener('cdi:onboarding:admin-projects-close-create', handleCloseCreateModal);
    };
  }, [projects]);

  useEffect(() => {
    const handleOpenDetail = () => {
      const firstProject = projects.page?.content?.[0];
      if (firstProject) {
        handleViewDetail(firstProject);
      }
    };

    const handleCloseDetail = () => {
      setIsDetailModalOpen(false);
      projects.clearSelectedProject();
      setProjectForDetail(null);
    };

    const handleOpenEdit = () => {
      const firstProject = projects.page?.content?.[0];
      if (firstProject) {
        handleEditClick(firstProject);
      }
    };

    const handleCloseEdit = () => {
      setIsEditModalOpen(false);
      setProjectForEdit(null);
    };

    window.addEventListener('cdi:onboarding:admin-projects-open-detail', handleOpenDetail);
    window.addEventListener('cdi:onboarding:admin-projects-close-detail', handleCloseDetail);
    window.addEventListener('cdi:onboarding:admin-projects-open-edit', handleOpenEdit);
    window.addEventListener('cdi:onboarding:admin-projects-close-edit', handleCloseEdit);

    return () => {
      window.removeEventListener('cdi:onboarding:admin-projects-open-detail', handleOpenDetail);
      window.removeEventListener('cdi:onboarding:admin-projects-close-detail', handleCloseDetail);
      window.removeEventListener('cdi:onboarding:admin-projects-open-edit', handleOpenEdit);
      window.removeEventListener('cdi:onboarding:admin-projects-close-edit', handleCloseEdit);
    };
  }, [projects, projects.page?.content]);

  const handleCreateProject = async (payload: CreateProjectPayload) => {
    const created = await projects.createProject(payload);
    setFeedback({ type: 'success', message: 'Proyecto registrado correctamente.' });
    return created;
  };

  const handleUpdateProject = async (projectId: string, payload: UpdateProjectPayload) => {
    const updated = await projects.updateProject(projectId, payload);
    setFeedback({ type: 'success', message: 'Proyecto editado correctamente.' });
    return updated;
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await projects.deleteProject(projectId);
      setFeedback({ type: 'success', message: 'Proyecto eliminado correctamente.' });
    } catch (error) {
      setFeedback({ type: 'error', message: translateProjectError(error, 'delete') });
    }
  };

  const handleStatusChange = async (projectId: string, status: string) => {
    try {
      await projects.changeStatus(projectId, status, `Estado actualizado a ${status} desde la consola de proyectos.`);
      setFeedback({ type: 'success', message: 'Estado del proyecto actualizado correctamente.' });
    } catch (error) {
      setFeedback({ type: 'error', message: translateProjectError(error, 'status') });
    }
  };

  const handleViewDetail = async (project: AdminProjectSummary) => {
    setProjectForDetail(project);
    setIsDetailModalOpen(true);
    await projects.selectProject(project.id);
  };

  const handleEditClick = async (project: AdminProjectSummary) => {
    const detail = await selectProject(project.id);
    if (!detail) {
      setFeedback({ type: 'error', message: 'No se pudo cargar el proyecto para editarlo.' });
      return;
    }
    setProjectForEdit(detail);
    setIsEditModalOpen(true);
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Proyectos', active: true }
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

      {/* Filters bar */}
      <AdminToolbar
        tourKey="admin.projects"
        searchTourId="admin.projects.search"
        filtersTourId="admin.projects.filters"
        actionTourId="admin.projects.create"
        search={{
          ariaLabel: 'Buscar proyectos',
          value: filters.search ?? '',
          placeholder: 'Buscar por nombre o resumen',
          onChange: (search) => setFilters((current) => ({ ...current, search, page: 0 })),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar proyectos por sede',
            value: filters.campusCode || 'all',
            placeholder: 'Sede',
            options: CAMPUSES,
            onChange: (value) => setFilters((current) => ({ ...current, campusCode: value === 'all' ? undefined : value, page: 0 })),
          },
          {
            ariaLabel: 'Filtrar proyectos por línea',
            value: filters.innovationLineCode || 'all',
            placeholder: 'Línea de innovación',
            options: INNOVATION_LINES,
            onChange: (value) => setFilters((current) => ({ ...current, innovationLineCode: value === 'all' ? undefined : value, page: 0 })),
          },
          {
            ariaLabel: 'Filtrar proyectos por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: PROJECT_STATUSES,
            onChange: (value) => setFilters((current) => ({ ...current, status: value === 'all' ? undefined : value, page: 0 })),
          },
        ]}
        action={
          <Button
            type="button"
            variant="navy"
            onClick={() => setIsCreateModalOpen(true)}
            className="mentor-raised-action mentor-raised-action--navy h-[54px] w-full shrink-0 px-[var(--space-5)] text-[length:var(--text-xs)] xl:min-w-[260px] xl:w-auto"
          >
            <Plus size={16} /> Registrar Proyecto
          </Button>
        }
      />

      <AdminTable
        type="projects"
        tourId="admin.projects.table"
        items={projects.page.content}
        isLoading={projects.isLoading}
        isCompact={isNarrow}
        pageInfo={projects.page}
        onPageChange={(page) => setFilters((curr) => ({ ...curr, page }))}
        pageSizeOptions={[5, 10, 25, 50]}
        onSizeChange={(size) => setFilters((curr) => ({ ...curr, size, page: 0 }))}
        onDelete={handleDeleteProject}
        onStatusChange={handleStatusChange}
        onView={handleViewDetail}
        onEdit={handleEditClick}
        isMutating={projects.isMutating}
      />

      {/* Create Project Modal */}
      <AdminFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        type="project"
        isSaving={projects.isMutating}
        onSubmit={(payload) => handleCreateProject(payload)}
      />

      {/* Detail Project Modal */}
      <AdminDetailModal
        open={isDetailModalOpen}
        onOpenChange={(open) => {
          setIsDetailModalOpen(open);
          if (!open) {
            projects.clearSelectedProject();
            setProjectForDetail(null);
            if (linkedProjectId) {
              setParams((current) => {
                const next = new URLSearchParams(current);
                next.delete('projectId');
                return next;
              }, { replace: true });
            }
          }
        }}
        type="project"
        isLoading={projects.isLoadingDetail}
        error={projects.detailError}
        summary={projectForDetail}
        detail={projects.selectedProject}
        actions={activeProject && (
          <Button type="button" variant="navy" size="sm"
            className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal"
            onClick={() => navigate('/admin/projects/assignments', { state: { project: activeProject } })}>
            Gestionar asignaciones
          </Button>
        )}
      />

      {/* Edit Project Modal */}
      <AdminFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        type="project"
        initialData={projectForEdit}
        isSaving={projects.isMutating}
        onSubmit={(payload) => handleUpdateProject(projectForEdit!.id, payload)}
      />
    </PageWrapper>
  );
}
export default AdminProjectsPage;
