import { useEffect, useState } from 'react';
import { ProjectFollowUpModal } from '../../components/projects/ProjectFollowUpModal';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { ChevronLeft, FolderKanban } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { AdminGanttChart } from '../../components/admin/AdminGanttChart';
import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { AdminProjectSelectorPanel } from '../../components/admin/AdminProjectSelectorPanel';
import { TourHelpButton } from '../../components/onboarding/TourHelpButton';
import { useUIStore } from '@infrastructure/store/useUIStore';
import type { AdminProjectSummary } from '@domain';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

function getMockStagesForTour(projectStartStr: string, projectEndStr: string) {
  const start = new Date(projectStartStr);
  const end = new Date(projectEndStr);
  
  const totalDays = Math.max(30, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  const quarter = Math.floor(totalDays / 4);

  const addDays = (d: Date, days: number) => {
    const res = new Date(d);
    res.setDate(res.getDate() + days);
    return res.toISOString().split('T')[0];
  };

  return [
    {
      id: 'mock-stage-1',
      name: 'Planificación e Investigación',
      description: 'Definición de requerimientos y estudio de factibilidad técnica del proyecto.',
      startDate: projectStartStr,
      endDate: addDays(start, quarter),
      orderIndex: 1,
      completed: true,
    },
    {
      id: 'mock-stage-2',
      name: 'Diseño UX/UI y Arquitectura',
      description: 'Creación de mockups en alta fidelidad y diseño del modelo de base de datos.',
      startDate: addDays(start, quarter + 1),
      endDate: addDays(start, quarter * 2),
      orderIndex: 2,
      completed: false,
    },
    {
      id: 'mock-stage-3',
      name: 'Desarrollo del Prototipo',
      description: 'Codificación del backend y frontend de la aplicación web de innovación.',
      startDate: addDays(start, (quarter * 2) + 1),
      endDate: addDays(start, quarter * 3),
      orderIndex: 3,
      completed: false,
    },
    {
      id: 'mock-stage-4',
      name: 'Pruebas y Lanzamiento',
      description: 'Control de calidad, pruebas de integración y despliegue inicial en producción.',
      startDate: addDays(start, (quarter * 3) + 1),
      endDate: projectEndStr,
      orderIndex: 4,
      completed: false,
    },
  ];
}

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
  const [followUpId, setFollowUpId] = useState<string | null>(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [stageInitialData, setStageInitialData] = useState<any>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const activeTourKey = useUIStore((s) => s.activeOnboardingTour);
  const isTourActive = activeTourKey === 'admin.roadmap';

  const projectStart = projects.selectedProject?.startDate || selectedProj?.startDate || new Date().toISOString().split('T')[0];
  const projectEnd = projects.selectedProject?.endDate || selectedProj?.endDate || new Date().toISOString().split('T')[0];

  const stagesToRender = isTourActive
    ? getMockStagesForTour(projectStart, projectEnd)
    : (projects.selectedProject?.stages || []);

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

  // Listen for onboarding selection events
  useEffect(() => {
    const handleSelectFirst = async () => {
      const firstProject = projects.page?.content?.[0];
      if (firstProject) {
        setSelectedProj(firstProject);
        await projects.selectProject(firstProject.id);
      }
    };

    const handleClear = () => {
      setSelectedProj(null);
      projects.clearSelectedProject();
    };

    window.addEventListener('cdi:onboarding:roadmap-select-first-project', handleSelectFirst);
    window.addEventListener('cdi:onboarding:roadmap-clear-selection', handleClear);
    return () => {
      window.removeEventListener('cdi:onboarding:roadmap-select-first-project', handleSelectFirst);
      window.removeEventListener('cdi:onboarding:roadmap-clear-selection', handleClear);
    };
  }, [projects]);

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
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Hojas de ruta', active: true }
      ]}
      action={
        <div className="sm:hidden">
          <TourHelpButton tourKey="admin.roadmap" label="Repetir guía de hoja de ruta" />
        </div>
      }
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
                  className="flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors self-start py-2 px-3 border border-[var(--border-default)] rounded-full bg-[var(--surface-base)] shadow-[var(--shadow-xs)]"
                >
                  <ChevronLeft size={16} /> Volver a proyectos
                </button>
              </div>
            )}

            {!selectedProj ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-[var(--surface-page)]">
                <div className="w-20 h-20 rounded-full bg-[var(--color-brand-50)] flex items-center justify-center text-[var(--color-brand-700)] mb-4 shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]">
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
                projectStartDate={projectStart}
                projectEndDate={projectEnd}
                stages={stagesToRender}
                onAddStageClick={handleOpenAddStage}
                isLoading={projects.isLoadingDetail}
                isSidebarVisible={isSidebarVisible}
                onToggleSidebar={() => setIsSidebarVisible(!isSidebarVisible)}
                onOpenFollowUp={() => setFollowUpId(selectedProj.id)}
              />
            )}
          </div>
        )}

        {/* Right Side: Project Search & List — has its own independent scroll */}
        {(!selectedProj || !isNarrow) && (isSidebarVisible || isNarrow) && (
          <AdminProjectSelectorPanel
            projects={projectList}
            selectedProject={selectedProj}
            searchValue={searchTerm}
            isLoading={projects.isLoading}
            title="Proyectos de Innovación"
            searchPlaceholder="Buscar por nombre..."
            searchAriaLabel="Buscar proyecto para hoja de ruta"
            emptyDescription="No se encontraron proyectos para la busqueda actual."
            className="min-h-0 w-full shrink-0 select-none rounded-none border-y-0 border-r-0 shadow-none lg:w-[360px]"
            listClassName="p-[var(--space-4)]"
            tourId="admin.roadmap.panel"
            itemTourId="admin.roadmap.project-select"
            getMetaLabel={(project) => project.startDate ? project.startDate.substring(0, 7) : 'Sin fecha'}
            pagination={{
              currentPage,
              totalPages,
              isFirstPage,
              isLastPage,
              onPreviousPage: () => setFilters(curr => ({ ...curr, page: curr.page - 1 })),
              onNextPage: () => setFilters(curr => ({ ...curr, page: curr.page + 1 })),
            }}
            onSearchChange={setSearchTerm}
            onSelectProject={handleSelectProject}
          />
        )}

      </div>

      <ProjectFollowUpModal
        projectId={followUpId}
        onOpenChange={(open) => {
          if (open || !followUpId) return;
          const id = followUpId;
          setFollowUpId(null);
          void projects.selectProject(id);
        }}
        onFeedback={(type, message) => setFeedback({ type, message })}
      />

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
