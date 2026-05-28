import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutGrid, 
  List, 
  Calendar, 
  ClipboardCheck, 
  MessageCircle, 
  ChevronRight, 
  FileText
} from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { Button } from '../../../components/ui/Button.tsx';
import { ProgressBar } from '../../../components/ui/ProgressBar.tsx';
import { cn } from '../../../lib/utils.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { useProjectsStore } from '../../../store/useProjectsStore.ts';
import { MOCK_PROJECTS_DETAIL, type ProjectData } from '../../../lib/mockData.ts';

type ProjectDeliverableItem = {
  id: string;
  title: string;
  project: string;
  date: string;
  daysLeft: string;
  type: 'doc' | 'upload';
  status: 'pending' | 'upcoming';
};

export function ProjectsPage() {
  const { viewMode, setViewMode } = useProjectsStore();
  const projectCards = useMemo(() => Object.values(MOCK_PROJECTS_DETAIL).map(toMockProjectCard), []);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.fromTo(containerRef.current, 
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );
  }, { dependencies: [viewMode] });

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Mis Proyectos', active: true }]}
      action={
        <div className="flex items-center bg-[var(--surface-base)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-1 shadow-[var(--shadow-xs)]">
          <ViewButton active={viewMode === 'grid'} onClick={() => setViewMode('grid')} icon={<LayoutGrid size={18} />} />
          <ViewButton active={viewMode === 'list'} onClick={() => setViewMode('list')} icon={<List size={18} />} />
          <ViewButton active={viewMode === 'deliverables'} onClick={() => setViewMode('deliverables')} icon={<Calendar size={18} />} />
        </div>
      }
    >
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 pb-10">
        
        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          <div ref={containerRef} className="min-h-[400px]">
            {viewMode === 'grid' && (
              projectCards.length > 0 ? <ProjectGrid projects={projectCards} /> : <ProjectsState message="No hay proyectos asignados." />
            )}
            {viewMode === 'list' && (
              projectCards.length > 0 ? <ProjectList projects={projectCards} /> : <ProjectsState message="No hay proyectos asignados." />
            )}
            {viewMode === 'deliverables' && <ProjectDeliverables items={[]} />}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

type ParticipantProjectCard = {
  id: string;
  title: string;
  code: string;
  image: string;
  progress: number;
  status: string;
  statusVariant: 'success' | 'warning' | 'info' | 'neutral';
  deadline: string;
  tasksCount: number;
  messagesCount: number;
  team: Array<{ name: string; avatar: string }>;
};

function toMockProjectCard(project: ProjectData): ParticipantProjectCard {
  return {
    id: project.id,
    title: project.title,
    code: project.subtitle,
    image: project.image,
    progress: project.progress,
    status: project.progress >= 100 ? 'Completado' : 'En curso',
    statusVariant: project.progress >= 100 ? 'success' : 'info',
    deadline: project.milestones.find((milestone) => milestone.status === 'current')?.date ?? 'Cronograma activo',
    tasksCount: project.deliverables.filter((deliverable) => deliverable.status === 'pending').length,
    messagesCount: 2,
    team: project.team.map((member) => ({
      name: member.name,
      avatar: member.avatar,
    })),
  };
}

function ViewButton({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={cn(
        "h-9 w-9 p-0 rounded-[var(--radius-sm)]",
        active 
          ? "bg-[var(--color-brand-100)] text-[var(--color-brand-700)] shadow-sm" 
          : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
      )}
    >
      {icon}
    </Button>
  );
}

function ProjectsState({ message }: { message: string }) {
  return (
    <Card className="min-h-[320px] flex items-center justify-center border-[var(--border-subtle)]">
      <p className="text-sm font-bold text-[var(--text-muted)]">{message}</p>
    </Card>
  );
}

function statusToneClass(statusVariant: ParticipantProjectCard['statusVariant']): string {
  if (statusVariant === 'success') return 'text-[var(--color-success)]';
  if (statusVariant === 'warning') return 'text-[var(--color-warning)]';
  if (statusVariant === 'info') return 'text-[var(--color-info)]';
  return 'text-[var(--text-muted)]';
}

function ProjectGrid({ projects }: { projects: ParticipantProjectCard[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {projects.map((project) => (
        <Link key={project.id} to={`/projects/${project.id}`}>
          <Card className="p-0 overflow-hidden flex flex-col h-full group hover:shadow-2xl transition-all duration-500 border-[var(--border-subtle)]">
            <div className="relative h-48 overflow-hidden">
              <img src={project.image} alt={project.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1 group-hover:text-[var(--color-brand-500)] transition-colors">{project.title}</h3>
                <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider">{project.code}</p>
              </div>
              
              <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--color-brand-500)] transition-colors">
                    <ClipboardCheck size={18} />
                    {project.tasksCount > 0 && <span className="text-[10px] font-bold bg-[var(--color-warning)] text-[var(--text-inverse)] w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-[var(--surface-base)]">{project.tasksCount}</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--color-brand-500)] transition-colors">
                    <MessageCircle size={18} />
                    {project.messagesCount > 0 && <span className="text-[10px] font-bold bg-[var(--color-info)] text-[var(--text-inverse)] w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-[var(--surface-base)]">{project.messagesCount}</span>}
                  </div>
                </div>
                
                <div className="flex -space-x-2">
                  {project.team.map((m, i) => (
                    <Avatar key={i} src={m.avatar} fallback={m.name[0]} size="xs" className="ring-2 ring-[var(--surface-base)]" />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function ProjectList({ projects }: { projects: ParticipantProjectCard[] }) {
  return (
    <div className="flex flex-col gap-4">
      {projects.map((project) => (
        <Link key={project.id} to={`/projects/${project.id}`}>
          <Card className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 group hover:border-[var(--color-brand-500)]/30 transition-all">
            <div className="w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden shrink-0 shadow-md">
              <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[var(--text-primary)] text-lg mb-0.5">{project.title}</h3>
              <p className="text-xs text-[var(--text-muted)]">{project.code}</p>
            </div>
            
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className={cn("text-sm font-bold", statusToneClass(project.statusVariant))}>
                {project.status}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">{project.deadline}</span>
            </div>
            
            <div className="w-full sm:w-32 flex flex-col gap-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-bold text-[var(--text-muted)]">{project.progress}%</span>
              </div>
              <ProgressBar 
                value={project.progress} 
                height="xs" 
                className={cn(
                  "[&>div>div]:bg-current",
                  statusToneClass(project.statusVariant)
                )}
              />
            </div>
            
            <div className="flex -space-x-2 shrink-0">
              {project.team.map((m, i) => (
                <Avatar key={i} src={m.avatar} fallback={m.name[0]} size="xs" className="ring-2 ring-[var(--surface-base)]" />
              ))}
            </div>
            
            <ChevronRight size={20} className="text-slate-300 group-hover:text-[var(--color-brand-500)] group-hover:translate-x-1 transition-all" />
          </Card>
        </Link>
      ))}
    </div>
  );
}

function ProjectDeliverables({ items }: { items: ProjectDeliverableItem[] }) {
  const grouped = {
    'ESTA SEMANA': items.filter(i => i.status === 'pending'),
    'PRÓXIMAMENTE': items.filter(i => i.status === 'upcoming')
  };

  if (items.length === 0) {
    return <ProjectsState message="No hay entregables pendientes." />;
  }

  return (
    <div className="flex flex-col gap-8">
      {Object.entries(grouped).map(([title, entries]) => (
        <div key={title} className="flex flex-col gap-4">
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-[var(--text-muted)] uppercase px-2">{title}</h2>
          {entries.map((item) => (
            <Card key={item.id} className="p-4 border-l-4 border-l-amber-500 hover:shadow-lg transition-all group">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl shrink-0">
                  {item.type === 'doc' ? <FileText size={24} /> : <Calendar size={24} />}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-[var(--text-primary)] group-hover:text-amber-600 transition-colors">{item.title}</h4>
                  <p className="text-xs text-[var(--text-muted)]">{item.project}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-amber-600">{item.date}</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-medium">{item.daysLeft}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ))}
    </div>
  );
}
