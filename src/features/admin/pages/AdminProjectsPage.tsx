import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { AdminProjectsFilters } from '../../../components/projects/AdminProjectsFilters';
import { AdminProjectsList } from '../../../components/projects/AdminProjectsList';
import { AdminProjectDetailModal } from '../../../components/projects/AdminProjectDetailModal';
import { CreateProjectModal } from '../../../components/projects/CreateProjectModal';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useAdminProjects } from '../hooks/useAdminProjects';
import type { AdminProjectSearchParams } from '../types';


export function AdminProjectsPage() {
  const [filters, setFilters] = useState<AdminProjectSearchParams>({
    page: 0,
    size: 5,
    sort: 'createdAt,desc'
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  
  const projects = useAdminProjects(filters);

  const handleSelectProject = async (projectId: string) => {
    const detail = await projects.selectProject(projectId);
    if (detail) {
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) {
      projects.clearSelectedProject();
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Proyectos', active: true }
      ]}
      className="pb-20 space-y-6"
    >
      {projects.error && (
        <Card className="border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-4">
          <p className="text-sm font-bold text-[var(--color-danger)]">{projects.error}</p>
        </Card>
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
            className="h-[54px] w-full xl:w-auto px-5 rounded-[var(--radius-lg)] font-bold text-xs uppercase tracking-wider gap-2 shrink-0 flex items-center justify-center bg-[var(--color-brand-700)] text-white hover:bg-[var(--color-brand-800)]"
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
        onSelect={handleSelectProject}
        onDelete={projects.deleteProject}
      />

      {/* Project detail tabs modal */}
      <AdminProjectDetailModal
        open={isModalOpen}
        onOpenChange={handleCloseModal}
        project={projects.selectedProject}
        isLoading={projects.isLoadingDetail}
        error={projects.detailError}
        isMutating={projects.isMutating}
        onChangeStatus={projects.changeStatus}
        onAddStage={projects.addStage}
        onEvaluate={projects.evaluate}
        onAddComment={projects.addComment}
        onRecordKpi={projects.recordKpi}
        onAssignMentor={projects.assignMentor}
        onAddMember={projects.addMember}
        onRemoveMember={projects.removeMember}
        fetchStages={projects.fetchStages}
        fetchDocuments={projects.fetchDocuments}
        fetchEvaluations={projects.fetchEvaluations}
        fetchTimeline={projects.fetchTimeline}
        fetchKpis={projects.fetchKpis}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreate={projects.createProject}
      />
    </PageWrapper>
  );
}
export default AdminProjectsPage;

