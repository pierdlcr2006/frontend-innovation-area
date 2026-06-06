import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { IntelligenceChat } from '../../components/admin/intelligence/IntelligenceChat';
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
  const [aiProject, setAiProject] = useState<AdminProjectSummary | null>(null);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const projects = useAdminProjects(filters);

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
    try {
      const created = await projects.createProject(payload);
      setFeedback({ type: 'success', message: 'Proyecto registrado correctamente.' });
      return created;
    } catch (error) {
      setIsCreateModalOpen(false);
      setFeedback({ type: 'error', message: translateProjectError(error, 'create') });
      return null;
    }
  };

  const handleUpdateProject = async (projectId: string, payload: UpdateProjectPayload) => {
    try {
      const updated = await projects.updateProject(projectId, payload);
      setFeedback({ type: 'success', message: 'Proyecto editado correctamente.' });
      return updated;
    } catch (error) {
      setIsEditModalOpen(false);
      setFeedback({ type: 'error', message: translateProjectError(error, 'update') });
      return null;
    }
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

  const handleEditClick = (project: AdminProjectSummary) => {
    setProjectForEdit(project);
    setIsEditModalOpen(true);
  };

  // Vista de chat IA embebida: reemplaza el main de la página al pulsar la acción
  // "IA" de un proyecto. La navegación (breadcrumb) refleja la ruta hasta el chat.
  if (aiProject) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Creación de proyectos', onClick: (e) => { e.preventDefault(); setAiProject(null); } },
          { label: `${aiProject.name} · Chat IA`, active: true },
        ]}
        className="pb-6"
      >
        <IntelligenceChat key={aiProject.id} projectId={aiProject.id} projectName={aiProject.name} />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Creación de proyecto', active: true }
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
            className="h-[54px] w-full shrink-0 rounded-full border-2 border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[260px] xl:w-auto"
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
        onDelete={handleDeleteProject}
        onStatusChange={handleStatusChange}
        onView={handleViewDetail}
        onEdit={handleEditClick}
        onChatWithAI={(project: AdminProjectSummary) => setAiProject(project)}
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
          }
        }}
        type="project"
        isLoading={projects.isLoadingDetail}
        error={projects.detailError}
        summary={projectForDetail}
        detail={projects.selectedProject}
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
