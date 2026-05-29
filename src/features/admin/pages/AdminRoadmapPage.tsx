import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { ChevronLeft, FolderKanban } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { SearchInput } from '../../../components/ui/SearchInput';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../hooks/useAdminProjects';
import { AdminGanttChart } from '../../../components/admin/AdminGanttChart';
import { AdminFormModal } from '../../../components/admin/AdminFormModal';
import { cn } from '../../../lib/utils';
import type { AdminProjectSummary } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const getStatusVariant = (status?: string | null) => {
  if (!status) return 'neutral';
  switch (status.toUpperCase()) {
    case 'APPROVED':
    case 'COMPLETED':
      return 'success';
    case 'INCUBATION':
      return 'info';
    case 'SUBMITTED':
    case 'IN_REVIEW':
      return 'warning';
    case 'REJECTED':
      return 'danger';
    default:
      return 'neutral';
  }
};

const getStatusLabel = (status?: string | null) => {
  if (!status) return 'Sin estado';
  switch (status.toUpperCase()) {
    case 'DRAFT': return 'Borrador';
    case 'SUBMITTED': return 'Presentado';
    case 'IN_REVIEW': return 'En revisión';
    case 'APPROVED': return 'Aprobado';
    case 'REJECTED': return 'Rechazado';
    case 'INCUBATION': return 'En incubación';
    case 'COMPLETED': return 'Completado';
    case 'ARCHIVED': return 'Archivado';
    default: return status;
  }
};

export function AdminRoadmapPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    page: 0,
    size: 15, // Load more projects for selection in sidebar
    search: '',
  });

  const projects = useAdminProjects(filters);
  const [selectedProj, setSelectedProj] = useState<AdminProjectSummary | null>(null);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [stageInitialData, setStageInitialData] = useState<any>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  // Clear feedback alert after 4s
  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Sync search query with debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters(curr => ({ ...curr, search: searchTerm, page: 0 }));
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleSelectProject = async (project: AdminProjectSummary) => {
    setSelectedProj(project);
    await projects.selectProject(project.id);
  };

  const handleBackToList = () => {
    setSelectedProj(null);
    projects.clearSelectedProject();
  };

  const handleOpenAddStage = () => {
    if (!selectedProj) return;
    const currentStagesCount = projects.selectedProject?.stages?.length ?? 0;
    
    // Auto-fill dates based on project constraints if possible
    const today = new Date().toISOString().split('T')[0];
    const projStart = String(projects.selectedProject?.startDate || selectedProj.startDate || today).slice(0, 10);
    const projEnd = String(projects.selectedProject?.endDate || selectedProj.endDate || today).slice(0, 10);
    
    setStageInitialData({
      name: '',
      description: '',
      startDate: projStart,
      endDate: projEnd,
      orderIndex: currentStagesCount + 1,
      projectStartDate: projStart,
      projectEndDate: projEnd,
    });
    setIsAddStageOpen(true);
  };

  const handleAddStageSubmit = async (payload: any) => {
    if (!selectedProj) return;
    await projects.addStage(
      selectedProj.id,
      payload.name,
      payload.description,
      payload.orderIndex,
      payload.startDate,
      payload.endDate
    );
    setFeedback({ type: 'success', message: `Etapa "${payload.name}" añadida correctamente.` });
    // Reload project details to show updated Gantt chart
    await projects.selectProject(selectedProj.id);
  };

  // Safe checks for project list content
  const projectList = projects.page?.content || [];
  const totalPages = projects.page?.totalPages || 0;
  const isFirstPage = projects.page?.first ?? true;
  const isLastPage = projects.page?.last ?? true;
  const currentPage = projects.page?.page || 0;

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Proyectos', href: '/admin/projects' },
        { label: 'Hoja de ruta', active: true }
      ]}
      className="overflow-hidden"
      fullWidth
    >
      {feedback && (
        <div className="absolute top-6 right-6 z-50 max-w-sm">
          <FeedbackAlert
            type={feedback.type}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        </div>
      )}

      {/* Main split grid — flex-1 grows to fill PageWrapper, dual independent scrolls */}
      <div className="flex w-full bg-[var(--surface-page)] border-t border-[var(--border-default)]" style={{ height: 'calc(100vh - 120px)' }}>
        
        {/* Left Side: Gantt chart — fills remaining space, SVAR manages its own internal scroll */}
        {(!isNarrow || selectedProj) && (
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col bg-[var(--surface-base)]">
            {/* Mobile back trigger */}
            {isNarrow && selectedProj && (
              <div className="p-4 shrink-0 border-b border-[var(--border-default)] bg-[var(--surface-base)]">
                <button
                  type="button"
                  onClick={handleBackToList}
                  className="flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors self-start py-2 px-3 border border-[var(--border-default)] rounded-full bg-white shadow-sm"
                >
                  <ChevronLeft size={16} /> Volver a proyectos
                </button>
              </div>
            )}

            {!selectedProj ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-[var(--surface-page)]">
                <div className="w-20 h-20 rounded-full bg-[var(--color-brand-50)] flex items-center justify-center text-[var(--color-brand-700)] mb-4 shadow-sm border border-[var(--border-subtle)]">
                  <FolderKanban size={36} />
                </div>
                <h3 className="text-lg font-black text-[var(--text-primary)]">
                  Ver Hoja de Ruta de Proyecto
                </h3>
                <p className="text-sm text-[var(--text-muted)] max-w-sm mt-2 font-medium">
                  Selecciona un proyecto del listado de la derecha para cargar y administrar su cronograma de etapas (Gantt).
                </p>
              </div>
            ) : (
              <AdminGanttChart
                projectId={selectedProj.id}
                projectName={selectedProj.name}
                projectStartDate={projects.selectedProject?.startDate || selectedProj.startDate}
                projectEndDate={projects.selectedProject?.endDate || selectedProj.endDate}
                stages={projects.selectedProject?.stages || []}
                onAddStageClick={handleOpenAddStage}
                isLoading={projects.isLoadingDetail}
                isSidebarVisible={isSidebarVisible}
                onToggleSidebar={() => setIsSidebarVisible(!isSidebarVisible)}
              />
            )}
          </div>
        )}

        {/* Right Side: Project Search & List — has its own independent scroll */}
        {(!selectedProj || !isNarrow) && (isSidebarVisible || isNarrow) && (
          <div className="w-full lg:w-[360px] shrink-0 border-l border-[var(--border-default)] bg-[var(--surface-base)] flex flex-col min-h-0 select-none">
            {/* Search header box */}
            <div className="p-4 border-b border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] pl-1">
                Proyectos de Innovación
              </h3>
              <SearchInput
                placeholder="Buscar por nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm('')}
              />
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {projects.isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="p-4 border border-[var(--border-default)] rounded-[var(--radius-lg)] animate-pulse space-y-3 bg-white">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-5 bg-slate-100 rounded w-1/4" />
                  </div>
                ))
              ) : projectList.length === 0 ? (
                <div className="text-center py-10 text-[var(--text-muted)] text-sm font-semibold">
                  No se encontraron proyectos.
                </div>
              ) : (
                projectList.map((p) => {
                  const isActive = selectedProj?.id === p.id;
                  return (
                    <Card
                      key={p.id}
                      hover
                      onClick={() => handleSelectProject(p)}
                      className={cn(
                        "p-4 cursor-pointer border border-[var(--border-default)] transition-all",
                        isActive 
                          ? "bg-[var(--color-brand-50)] border-[var(--color-brand-700)] shadow-sm scale-[0.99]" 
                          : "bg-[var(--surface-base)]"
                      )}
                    >
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className="text-sm font-black text-[var(--text-primary)] leading-snug line-clamp-2">
                          {p.name}
                        </h4>
                        <div className="flex items-center justify-between mt-1">
                          <Badge variant={getStatusVariant(p.status)} size="sm">
                            {getStatusLabel(p.status)}
                          </Badge>
                          <span className="text-[10px] text-[var(--text-muted)] font-bold">
                            {p.startDate ? p.startDate.substring(0, 7) : 'Sin fecha'}
                          </span>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>

            {/* List Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs bg-[var(--surface-subtle)]/30 font-bold text-[var(--text-secondary)]">
                <button
                  type="button"
                  disabled={isFirstPage}
                  onClick={() => setFilters(curr => ({ ...curr, page: curr.page - 1 }))}
                  className="px-3 py-1.5 border border-[var(--border-default)] rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <span>
                  {currentPage + 1} de {totalPages}
                </span>
                <button
                  type="button"
                  disabled={isLastPage}
                  onClick={() => setFilters(curr => ({ ...curr, page: curr.page + 1 }))}
                  className="px-3 py-1.5 border border-[var(--border-default)] rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Shared AdminFormModal for adding project stage */}
      <AdminFormModal
        open={isAddStageOpen}
        onOpenChange={setIsAddStageOpen}
        type="stage"
        initialData={stageInitialData}
        isSaving={projects.isMutating}
        onSubmit={handleAddStageSubmit}
      />

    </PageWrapper>
  );
}
