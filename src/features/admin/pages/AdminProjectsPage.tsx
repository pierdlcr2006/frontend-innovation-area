import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminProjectsFilters } from '../../../components/projects/AdminProjectsFilters';
import { AdminProjectsList } from '../../../components/projects/AdminProjectsList';
import { CreateProjectModal } from '../../../components/projects/CreateProjectModal';
import { Button } from '../../../components/ui/Button';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../hooks/useAdminProjects';
import type { AdminProjectSearchParams, CreateProjectPayload } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminProjectsPage() {
  const [filters, setFilters] = useState<AdminProjectSearchParams>({
    page: 0,
    size: 5,
    sort: 'createdAt,desc'
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  
  const projects = useAdminProjects(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleCreateProject = async (payload: CreateProjectPayload) => {
    const created = await projects.createProject(payload);
    setFeedback({ type: 'success', message: 'Proyecto registrado correctamente.' });
    return created;
  };

  const handleDeleteProject = async (projectId: string) => {
    await projects.deleteProject(projectId);
    setFeedback({ type: 'success', message: 'Proyecto eliminado correctamente.' });
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Proyectos', active: true }
      ]}
      className="pb-20 space-y-6"
    >
      {(feedback || projects.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? projects.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Filters bar */}
      <AdminProjectsFilters
        filters={filters}
        onChange={setFilters}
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

      {/* Projects list */}
      <AdminProjectsList
        projects={projects.page.content}
        isLoading={projects.isLoading}
        isCompact={isNarrow}
        pageInfo={projects.page}
        onPageChange={(page) => setFilters((curr) => ({ ...curr, page }))}
        onDelete={handleDeleteProject}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreate={handleCreateProject}
      />
    </PageWrapper>
  );
}
export default AdminProjectsPage;
