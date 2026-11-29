import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import { CalendarDays, ChevronDown, Plus } from 'lucide-react';
import { ProjectFollowUpModal } from '@presentation/components/projects/ProjectFollowUpModal';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Button } from '@presentation/components/ui/Button';
import { Loading } from '@presentation/components/ui/Spinner';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '@presentation/components/ui/Modal';
import { useAdminProjects } from '@presentation/hooks/admin/useAdminProjects';
import { useInnovationLines } from '@presentation/hooks/admin/useInnovationLines';
import { AdminGanttChart } from '@presentation/components/admin/AdminGanttChart';
import { AdminFormModal } from '@presentation/components/admin/AdminFormModal';
import { AdminProjectSelectorPanel } from '@presentation/components/admin/AdminProjectSelectorPanel';
import { roadmapLineCover, roadmapLineIcon } from '@presentation/components/admin/roadmap-line-icon';
import { formatRoadmapDay, todayInLima } from '@presentation/components/admin/roadmap-calendar';
import { useUIStore } from '@infrastructure/store/useUIStore';
import { getInnovationLineLabel } from '@shared/utils';
import type { AdminProjectStage, AdminProjectSummary } from '@domain';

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
  const compact = useMediaQuery({ maxWidth: 767 }) || isMobile;
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ page: 0, size: 15, search: '', sort: 'updatedAt,desc' });
  const projects = useAdminProjects(filters);
  const { lines } = useInnovationLines();
  const { state } = useLocation();
  const initialProject = (state as { project?: AdminProjectSummary } | null)?.project ?? null;
  const [selected, setSelected] = useState(initialProject);
  const [selecting, setSelecting] = useState(false);
  const [stageForm, setStageForm] = useState<Partial<AdminProjectStage> & { projectStartDate?: string; projectEndDate?: string }>();
  const [followUpStage, setFollowUpStage] = useState<string>();
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const isTourActive = useUIStore((s) => s.activeOnboardingTour === 'admin.roadmap');
  const selectProject = projects.selectProject;
  const firstProject = projects.page.content[0];

  useEffect(() => {
    if (!selected && firstProject) setSelected(firstProject);
  }, [selected, firstProject]);

  useEffect(() => {
    if (selected) void selectProject(selected.id);
  }, [selected, selectProject]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => current.search === searchTerm ? current : { ...current, search: searchTerm, page: 0 });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const selectFirst = () => {
      if (firstProject) setSelected(firstProject);
      setSelecting(false);
    };
    const clear = () => setSelecting(false);
    window.addEventListener('cdi:onboarding:roadmap-select-first-project', selectFirst);
    window.addEventListener('cdi:onboarding:roadmap-clear-selection', clear);
    return () => {
      window.removeEventListener('cdi:onboarding:roadmap-select-first-project', selectFirst);
      window.removeEventListener('cdi:onboarding:roadmap-clear-selection', clear);
    };
  }, [firstProject]);

  const detail = projects.selectedProject?.id === selected?.id ? projects.selectedProject : null;
  const project = detail ?? selected;
  const line = lines.find(({ id }) => id === project?.innovationLineId);
  const category = line?.name ?? getInnovationLineLabel(project?.innovationLineId);
  const icon = roadmapLineIcon(line?.code ?? category);
  const cover = roadmapLineCover(line?.code ?? category);
  const today = todayInLima();
  const showTourStages = isTourActive && !detail?.stages.length && project?.startDate && project.endDate;
  const stages = showTourStages && project?.startDate && project.endDate
    ? getMockStagesForTour(project.startDate, project.endDate)
    : (detail?.stages ?? []);

  function openStageForm() {
    if (!detail) return;
    const start = detail.startDate?.slice(0, 10);
    const end = detail.endDate?.slice(0, 10);
    const now = new Date(today * 86_400_000).toISOString().slice(0, 10);
    setStageForm({
      name: '',
      description: '',
      startDate: start ?? now,
      endDate: end ?? start ?? now,
      orderIndex: Math.max(0, ...detail.stages.map(({ orderIndex }) => orderIndex)) + 1,
      projectStartDate: start,
      projectEndDate: end,
    });
  }

  async function addStage(payload: { name: string; description: string; orderIndex: number; startDate: string; endDate: string }) {
    if (!detail) return null;
    const stage = await projects.addStage(detail.id, payload.name, payload.description, payload.orderIndex, payload.startDate, payload.endDate);
    setFeedback({ type: 'success', message: `Hito «${stage.name}» añadido.` });
    return stage;
  }

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Hojas de ruta', active: true }]}
      className="min-h-full max-w-none space-y-4 bg-[var(--surface-base)]"
    >
      {feedback && <FeedbackAlert {...feedback} onDismiss={() => setFeedback(null)} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-16 shrink-0 place-items-center rounded-[var(--radius-lg)] bg-[var(--color-success-bg)]">
            <span className="roadmap-category-icon" role="img" aria-label={category} style={{ maskImage: `url(${icon})` }} />
          </div>
          <div className="min-w-0">
            <span className="text-sm text-[var(--text-secondary)]">Proyecto</span>
            <h1 className="break-words text-xl font-bold md:text-2xl">{project?.name ?? 'Hojas de ruta'}</h1>
            <p className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
              <CalendarDays size={15} aria-hidden="true" /> Hoy · {formatRoadmapDay(today, true)}
              {showTourStages && <span>· Datos de ejemplo</span>}
            </p>
          </div>
        </div>
        <div className={compact ? "grid w-full grid-cols-2 gap-2" : "flex flex-wrap gap-2"}>
          <Button type="button" variant="ghost" data-tour="admin.roadmap.project-select"
            className="border border-[var(--border-default)] normal-case tracking-normal" onClick={() => setSelecting(true)}>
            {project ? 'Cambiar proyecto' : 'Seleccionar proyecto'} <ChevronDown size={16} aria-hidden="true" />
          </Button>
          <Button type="button" variant="navy" data-tour="admin.roadmap.add-stage"
            className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal"
            disabled={!detail || projects.isLoadingDetail} onClick={openStageForm}>
            <Plus size={16} aria-hidden="true" /> Añadir hito
          </Button>
        </div>
      </div>

      {((!detail && projects.isLoadingDetail) || (!project && projects.isLoading)) ? <Loading message="Cargando hoja de ruta…" />
        : projects.detailError ? <FeedbackAlert type="error" message={projects.detailError} />
        : !project ? <p>{projects.error ?? 'Aún no hay proyectos disponibles.'}</p>
        : detail && <AdminGanttChart key={detail.id} stages={stages} projectStartDate={detail.startDate}
          projectEndDate={detail.endDate} cover={cover} onOpenFollowUp={setFollowUpStage} />}

      <Modal open={selecting} onOpenChange={setSelecting}>
        <ModalContent className="max-w-xl">
          <ModalHeader>
            <ModalTitle>Seleccionar proyecto</ModalTitle>
            <ModalDescription>Busca un proyecto para abrir su cronograma.</ModalDescription>
          </ModalHeader>
          <AdminProjectSelectorPanel projects={projects.page.content} selectedProject={selected}
            searchValue={searchTerm} isLoading={projects.isLoading} title="Proyectos"
            searchPlaceholder="Buscar por nombre…" searchAriaLabel="Buscar proyecto para hoja de ruta"
            emptyDescription="No se encontraron proyectos."
            listClassName="max-h-[42vh] overflow-y-auto p-2"
            pagination={{
              currentPage: projects.page.page, totalPages: projects.page.totalPages,
              isFirstPage: projects.page.first, isLastPage: projects.page.last,
              onPreviousPage: () => setFilters((current) => ({ ...current, page: Math.max(0, current.page - 1) })),
              onNextPage: () => setFilters((current) => ({ ...current, page: current.page + 1 })),
            }}
            onSearchChange={setSearchTerm}
            onSelectProject={(choice) => { setSelected(choice); setSelecting(false); }}
          />
        </ModalContent>
      </Modal>

      <ProjectFollowUpModal projectId={followUpStage ? project?.id ?? null : null}
        focusStageId={followUpStage}
        onOpenChange={(open) => {
          if (open) return;
          setFollowUpStage(undefined);
          if (project) void selectProject(project.id);
        }}
        onFeedback={(type, message) => setFeedback({ type, message })} />

      <AdminFormModal open={Boolean(stageForm)} onOpenChange={(open) => { if (!open) setStageForm(undefined); }}
        type="stage" initialData={stageForm} isSaving={projects.isMutating} onSubmit={addStage} />
    </PageWrapper>
  );
}
