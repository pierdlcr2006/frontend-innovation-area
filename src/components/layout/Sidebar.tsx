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
  ChevronDown
} from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { MOCK_CONVOCATORIAS } from '../../lib/mockData.ts';

interface SidebarProps extends HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className, ...props }: SidebarProps) {
  const location = useLocation();
  const [isPostulacionesOpen, setIsPostulacionesOpen] = useState(false);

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

        <SidebarItem to="/equipo" icon={<Users size={20} />} label="Mi Equipo" />
        <SidebarItem to="/bitacoras" icon={<BookOpen size={20} />} label="Bitácoras" />
        <SidebarItem to="/asesor" icon={<GraduationCap size={20} />} label="Mi Asesor" />
        <SidebarItem to="/perfil" icon={<UserCircle size={20} />} label="Mi Perfil" />
      </nav>
    </aside>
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
