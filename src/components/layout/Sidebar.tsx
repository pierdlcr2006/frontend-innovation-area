import { type HTMLAttributes, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  FolderKanban, 
  Megaphone, 
  Users, 
  BookOpen, 
  GraduationCap, 
  UserCircle,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { MOCK_CONVOCATORIAS, MOCK_MY_TEAM_PROJECTS } from '../../lib/mockData.ts';

interface SidebarProps extends HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className, ...props }: SidebarProps) {
  const location = useLocation();
  const [isPostulacionesOpen, setIsPostulacionesOpen] = useState(false);
  const [isEquipoOpen, setIsEquipoOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(prev => prev === projectId ? null : projectId);
  };

  return (
    <aside className={cn('bg-[var(--sidebar-bg)] flex flex-col shadow-[var(--shadow-sidebar)] z-40', className)} {...props}>
      <div className="h-30 flex items-center px-8 border-b border-[var(--border-subtle)] shrink-0">
        <img src="/logo.png" alt="CDI Logo" className="h-30 w-auto object-contain" />
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
        <div className="text-[10px] font-bold tracking-[var(--tracking-label)] text-[var(--text-muted)] uppercase mb-4 px-2">
          Participante
        </div>
        
        <SidebarItem 
          to="/dashboard" 
          icon={<Home size={20} />} 
          label="Inicio" 
          active={location.pathname === '/dashboard' || location.pathname === '/'} 
        />
        <SidebarItem 
          to="/projects" 
          icon={<FolderKanban size={20} />} 
          label="Mis Proyectos" 
          active={location.pathname.startsWith('/projects')} 
        />
        
        {/* Dropdown Item: Postulaciones */}
        <div className="flex flex-col">
          <button
            onClick={() => setIsPostulacionesOpen(!isPostulacionesOpen)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group w-full',
              location.pathname.startsWith('/convocatorias')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <Megaphone size={20} className={cn(location.pathname.startsWith('/convocatorias') ? 'text-[var(--color-brand-700)]' : 'text-[var(--sidebar-item-icon)] group-hover:text-[var(--text-primary)]')} />
            <span className="flex-1 text-left">Postulaciones</span>
            <ChevronDown size={16} className={cn('transition-transform duration-300', isPostulacionesOpen && 'rotate-180')} />
          </button>
          
          <div className={cn('overflow-hidden transition-all duration-300', isPostulacionesOpen ? 'max-h-[500px] mt-1' : 'max-h-0')}>
            <div className="pl-6 space-y-1">
              {MOCK_CONVOCATORIAS.map((conv) => (
                <Link
                  key={conv.id}
                  to={`/convocatorias/${conv.id}`}
                  className={cn(
                    "flex items-center gap-3 p-2 rounded-lg transition-all hover:bg-slate-50 group",
                    location.pathname === `/convocatorias/${conv.id}` && "bg-blue-50"
                  )}
                >
                  <img src={conv.image} className="w-8 h-8 rounded-md object-cover shadow-sm" alt="" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-bold text-[var(--text-primary)] truncate">{conv.title}</span>
                    <span className="text-[9px] text-[var(--text-muted)] truncate">{conv.area}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Dropdown Item: Mi Equipo — Nested: Projects → Team options */}
        <div className="flex flex-col">
          <button
            onClick={() => setIsEquipoOpen(!isEquipoOpen)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group w-full',
              location.pathname.startsWith('/team')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <Users size={20} className={cn(location.pathname.startsWith('/team') ? 'text-[var(--color-brand-700)]' : 'text-[var(--sidebar-item-icon)] group-hover:text-[var(--text-primary)]')} />
            <span className="flex-1 text-left">Mi Equipo</span>
            <ChevronDown size={16} className={cn('transition-transform duration-300', isEquipoOpen && 'rotate-180')} />
          </button>
          
          {/* Level 1: List of projects the participant belongs to */}
          <div className={cn('overflow-hidden transition-all duration-300', isEquipoOpen ? 'max-h-[800px] mt-1' : 'max-h-0')}>
            <div className="pl-4 space-y-1">
              {MOCK_MY_TEAM_PROJECTS.map((project) => {
                const isProjectSelected = selectedProjectId === project.id;
                return (
                  <div key={project.id} className="flex flex-col">
                    <button
                      onClick={() => handleProjectClick(project.id)}
                      className={cn(
                        "flex items-center gap-3 p-2 rounded-lg transition-all hover:bg-slate-50 group w-full text-left",
                        isProjectSelected && "bg-blue-50/70"
                      )}
                    >
                      <img src={project.image} className="w-8 h-8 rounded-lg object-cover shadow-sm shrink-0" alt="" />
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className={cn(
                          "text-[11px] font-bold truncate",
                          isProjectSelected ? "text-[var(--color-brand-700)]" : "text-[var(--text-primary)]"
                        )}>{project.title}</span>
                        <span className="text-[9px] text-[var(--text-muted)] truncate">{project.area}</span>
                      </div>
                      <ChevronRight size={14} className={cn(
                        "text-slate-300 transition-transform duration-200 shrink-0",
                        isProjectSelected && "rotate-90 text-[var(--color-brand-600)]"
                      )} />
                    </button>

                    {/* Level 2: Team sub-options for selected project */}
                    <div className={cn(
                      'overflow-hidden transition-all duration-300',
                      isProjectSelected ? 'max-h-[200px] mt-1' : 'max-h-0'
                    )}>
                      <div className="pl-6 space-y-0.5 pb-2">
                        <TeamSubItem 
                          to="/team/members" 
                          label="Miembros y roles" 
                          active={location.pathname === '/team/members'} 
                        />
                        <TeamSubItem 
                          to="/team/chat" 
                          label="Comunicación" 
                          active={location.pathname === '/team/chat'} 
                        />
                        <TeamSubItem 
                          to="/team/files" 
                          label="Archivos del equipo" 
                          active={location.pathname === '/team/files'} 
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <SidebarItem to="/bitacoras" icon={<BookOpen size={20} />} label="Bitácoras" />
        <SidebarItem to="/asesor" icon={<GraduationCap size={20} />} label="Mi Asesor" />
        <SidebarItem to="/perfil" icon={<UserCircle size={20} />} label="Mi Perfil" />
      </nav>
    </aside>
  );
}

/** Team sub-option link (level 2 inside project dropdown) */
function TeamSubItem({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2.5 py-2 px-3 rounded-lg text-[11px] font-bold transition-all hover:bg-slate-50",
        active ? "text-[var(--color-brand-700)] bg-blue-50/50" : "text-[var(--text-muted)]"
      )}
    >
      <div className={cn(
        "w-1.5 h-1.5 rounded-full shrink-0",
        active ? "bg-[var(--color-brand-700)]" : "bg-slate-300"
      )} />
      {label}
    </Link>
  );
}

function SidebarItem({ 
  to, 
  icon, 
  label, 
  active, 
  badge 
}: { 
  to: string, 
  icon: React.ReactNode, 
  label: string, 
  active?: boolean, 
  badge?: string 
}) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
        active 
          ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)] shadow-sm' 
          : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
      )}
    >
      <span className={cn(
        'flex items-center justify-center',
        active ? 'text-[var(--color-brand-700)]' : 'text-[var(--sidebar-item-icon)] group-hover:text-[var(--text-primary)]'
      )}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--color-brand-700)] text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}
