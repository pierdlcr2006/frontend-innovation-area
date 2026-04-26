import { useRef } from 'react';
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
import { AppShell } from '../../../components/layout/AppShell.tsx';
import { PageWrapper } from '../../../components/layout/PageWrapper.tsx';
import { Card } from '../../../components/ui/Card.tsx';
import { Avatar } from '../../../components/ui/Avatar.tsx';
import { ProgressBar } from '../../../components/ui/ProgressBar.tsx';
import { cn } from '../../../lib/utils.ts';
import { gsap } from '../../../lib/gsapConfig.ts';
import { useGSAP } from '@gsap/react';
import { useProjectsStore } from '../../../store/useProjectsStore.ts';

const MOCK_PROJECTS = [
  {
    id: '1',
    title: 'EcoTech 2024',
    code: 'EcoTech-24 · PFR L 2026 - 1',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop',
    progress: 60,
    status: 'Informe técnico',
    statusVariant: 'warning',
    deadline: 'Vence 9 Abr',
    tasksCount: 2,
    messagesCount: 1,
    team: [
      { name: 'User 1', avatar: 'https://i.pravatar.cc/150?u=1' },
      { name: 'User 2', avatar: 'https://i.pravatar.cc/150?u=2' },
      { name: 'User 3', avatar: 'https://i.pravatar.cc/150?u=3' }
    ]
  },
  {
    id: '2',
    title: 'SmartCity IoT',
    code: 'SmartC-IA · PFR L 2026 - 1',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop',
    progress: 85,
    status: 'En revisión',
    statusVariant: 'info',
    deadline: 'Entregado 1 Abr',
    tasksCount: 1,
    messagesCount: 1,
    team: [
      { name: 'User 4', avatar: 'https://i.pravatar.cc/150?u=4' },
      { name: 'User 5', avatar: 'https://i.pravatar.cc/150?u=5' }
    ]
  },
  {
    id: '3',
    title: 'AgroBot Perú',
    code: 'AgroBot-23 · PFR L 2023 - 2',
    image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&auto=format&fit=crop',
    progress: 100,
    status: 'Finalizado',
    statusVariant: 'success',
    deadline: 'Dic 2023 · 18/20',
    tasksCount: 0,
    messagesCount: 0,
    team: [
      { name: 'User 6', avatar: 'https://i.pravatar.cc/150?u=6' },
      { name: 'User 7', avatar: 'https://i.pravatar.cc/150?u=7' }
    ]
  }
];

const DELIVERABLES = [
  { id: 'd1', title: 'Informe técnico — Etapa 2', project: 'EcoTech 2024', date: '9 Abr', daysLeft: '5 días', type: 'doc', status: 'pending' },
  { id: 'd2', title: 'Presentación Demo final', project: 'EcoTech 2024', date: '25 Abr', daysLeft: '21 días', type: 'upload', status: 'upcoming' }
];

export function ProjectsPage() {
  const { viewMode, setViewMode } = useProjectsStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.fromTo(containerRef.current, 
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );
  }, { dependencies: [viewMode] });

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 pb-10">
          
          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <h1 className="text-sm font-bold text-[var(--text-muted)] tracking-widest uppercase">
                MIS PROYECTOS <span className="mx-1">·</span> {MOCK_PROJECTS.length}
              </h1>
              
              <div className="flex items-center bg-white rounded-xl border border-[var(--border-subtle)] p-1 shadow-sm">
                <ViewButton active={viewMode === 'grid'} onClick={() => setViewMode('grid')} icon={<LayoutGrid size={18} />} />
                <ViewButton active={viewMode === 'list'} onClick={() => setViewMode('list')} icon={<List size={18} />} />
                <ViewButton active={viewMode === 'deliverables'} onClick={() => setViewMode('deliverables')} icon={<Calendar size={18} />} />
              </div>
            </div>

            <div ref={containerRef} className="min-h-[400px]">
              {viewMode === 'grid' && <ProjectGrid projects={MOCK_PROJECTS} />}
              {viewMode === 'list' && <ProjectList projects={MOCK_PROJECTS} />}
              {viewMode === 'deliverables' && <ProjectDeliverables items={DELIVERABLES} />}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="w-full md:w-72 lg:w-80 shrink-0 flex flex-col gap-6">
            <TodoCard />
            <MentorMessagesCard />
          </aside>
        </div>
      </PageWrapper>
    </AppShell>
  );
}

function ViewButton({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-2 rounded-lg transition-all",
        active 
          ? "bg-[var(--color-brand-100)] text-[var(--color-brand-700)] shadow-sm" 
          : "text-[var(--text-muted)] hover:bg-slate-50 hover:text-[var(--text-primary)]"
      )}
    >
      {icon}
    </button>
  );
}

function ProjectGrid({ projects }: { projects: typeof MOCK_PROJECTS }) {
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
                    {project.tasksCount > 0 && <span className="text-[10px] font-bold bg-amber-400 text-white w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">{project.tasksCount}</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--color-brand-500)] transition-colors">
                    <MessageCircle size={18} />
                    {project.messagesCount > 0 && <span className="text-[10px] font-bold bg-blue-500 text-white w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">{project.messagesCount}</span>}
                  </div>
                </div>
                
                <div className="flex -space-x-2">
                  {project.team.map((m, i) => (
                    <Avatar key={i} src={m.avatar} fallback={m.name[0]} size="xs" className="ring-2 ring-white" />
                  ))}
                  {project.id === '1' && (
                    <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">+1</div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function ProjectList({ projects }: { projects: typeof MOCK_PROJECTS }) {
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
              <span className={cn(
                "text-sm font-bold",
                project.statusVariant === 'success' ? 'text-emerald-500' : 
                project.statusVariant === 'warning' ? 'text-amber-500' : 'text-blue-500'
              )}>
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
                  project.statusVariant === 'success' ? 'text-emerald-500' : 
                  project.statusVariant === 'warning' ? 'text-amber-500' : 'text-blue-500'
                )}
              />
            </div>
            
            <div className="flex -space-x-2 shrink-0">
              {project.team.map((m, i) => (
                <Avatar key={i} src={m.avatar} fallback={m.name[0]} size="xs" className="ring-2 ring-white" />
              ))}
            </div>
            
            <ChevronRight size={20} className="text-slate-300 group-hover:text-[var(--color-brand-500)] group-hover:translate-x-1 transition-all" />
          </Card>
        </Link>
      ))}
    </div>
  );
}

function ProjectDeliverables({ items }: { items: typeof DELIVERABLES }) {
  const grouped = {
    'ESTA SEMANA': items.filter(i => i.status === 'pending'),
    'PRÓXIMAMENTE': items.filter(i => i.status === 'upcoming')
  };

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

function TodoCard() {
  const tasks = [
    { id: 1, title: 'Informe técnico — Etapa 2', info: 'EcoTech 2024 · vence 9 Abr', color: 'orange' },
    { id: 2, title: 'Completar formulario de postulación', info: 'Energía Renovable 2024 · cierre 20 Abr', color: 'blue' },
    { id: 3, title: 'Adjuntar carta de presentación', info: 'Postulación Salud Digital · cierre 30 Abr', color: 'blue' },
  ];

  return (
    <Card className="p-6 bg-white border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={20} className="text-blue-500" />
          <h3 className="font-bold text-[var(--text-primary)]">Por hacer</h3>
        </div>
        <span className="w-5 h-5 bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">3</span>
      </div>
      
      <div className="flex flex-col gap-5">
        {tasks.map(task => (
          <div key={task.id} className="flex gap-3 group cursor-pointer">
            <div className={cn(
              "w-1.5 h-1.5 rounded-full mt-2 shrink-0",
              task.color === 'orange' ? 'bg-orange-500' : 'bg-blue-600'
            )} />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)] leading-tight group-hover:text-blue-600 transition-colors">{task.title}</p>
              <p className="text-[10px] text-[var(--text-muted)] font-medium mt-1">{task.info}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function MentorMessagesCard() {
  const messages = [
    { 
      id: 1, 
      sender: 'Dr. José Ramírez', 
      date: '1 Abr', 
      project: 'EcoTech 2024',
      text: '"Buen avance. Refuerza la metodología en el informe de Etapa 2 antes de entregarlo."',
      avatar: 'https://i.pravatar.cc/150?u=mentor1'
    },
    { 
      id: 2, 
      sender: 'Ing. Laura Vega', 
      date: '28 Mar', 
      project: 'SmartCampus IA',
      text: '"El prototipo se ve prometedor. Agreguen métricas de rendimiento en..."',
      avatar: 'https://i.pravatar.cc/150?u=mentor2'
    }
  ];

  return (
    <Card className="p-6 bg-white border-[var(--border-subtle)] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} className="text-blue-500" />
          <h3 className="font-bold text-[var(--text-primary)]">Mensajes del mentor</h3>
        </div>
        <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full">2</span>
      </div>
      
      <div className="flex flex-col gap-8">
        {messages.map(msg => (
          <div key={msg.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={msg.avatar} fallback={msg.sender[0]} size="sm" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{msg.sender}</span>
                  <div className="flex items-center gap-2 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                    <FileText size={10} className="text-blue-600" />
                    <span className="text-[9px] font-bold text-blue-600">{msg.project}</span>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">{msg.date}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] italic leading-relaxed pl-12">{msg.text}</p>
            <button className="text-[10px] font-bold text-blue-600 hover:underline pl-12 self-start">Responder</button>
          </div>
        ))}
      </div>
    </Card>
  );
}
