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
  ChevronRight,
  PanelLeft,
  PanelLeftClose,
} from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { MOCK_CONVOCATORIAS, MOCK_MY_TEAM_PROJECTS } from '../../lib/mockData.ts';

/*
 * Sidebar — CDI Platform
 * • Rail mode (72px) por defecto — solo iconos + logo-2.png
 * • Se expande a 260px al pasar el cursor O cuando está "pinned"
 * • Logo swap: logo-2.png (colapsado) ↔ logo.png (expandido)
 * • Botón pin en la base del sidebar
 * • Mismo fondo que el Topbar: var(--sidebar-bg)
 * • React Router <Link> no re-monta el sidebar al navegar
 */

const W_COLLAPSED = 72;
const W_EXPANDED  = 260;

interface SidebarProps extends HTMLAttributes<HTMLDivElement> {
  forceOpen?: boolean;
}

export function Sidebar({ className, forceOpen = false, ...props }: SidebarProps) {
  const location = useLocation();

  const [isPinned,  setIsPinned]  = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const [isPostulacionesOpen, setIsPostulacionesOpen] = useState(false);
  const [isEquipoOpen,        setIsEquipoOpen]        = useState(false);
  const [selectedProjectId,   setSelectedProjectId]   = useState<string | null>(null);

  const isExpanded = forceOpen || isPinned || isHovered;

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(prev => prev === projectId ? null : projectId);
  };

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { if (!isPinned) setIsHovered(false); }}
      style={{
        width:    isExpanded ? W_EXPANDED : W_COLLAPSED,
        minWidth: isExpanded ? W_EXPANDED : W_COLLAPSED,
        transition: 'width 280ms cubic-bezier(0.4,0,0.2,1), min-width 280ms cubic-bezier(0.4,0,0.2,1)',
      }}
      className={cn(
        'bg-[var(--sidebar-bg)] flex flex-col z-40 overflow-hidden',
        'border-r border-[var(--border-subtle)]',
        className
      )}
      {...props}
    >
      {/* ══════════════ LOGO AREA ══════════════ */}
      <div className="h-16 flex items-center justify-center shrink-0 border-b border-[var(--border-subtle)] px-3 overflow-hidden">
        {/* logo-2.png: ícono solo — visible cuando colapsado */}
        <img
          src="/logo-2.png"
          alt="CDI"
          className="shrink-0 object-contain"
          style={{
            height: 38,
            width:  38,
            opacity:    isExpanded ? 0 : 1,
            position:   isExpanded ? 'absolute' : 'relative',
            transition: 'opacity 180ms ease',
            pointerEvents: 'none',
          }}
        />
        {/* logo.png: logo completo — visible cuando expandido */}
        <img
          src="/logo.png"
          alt="CDI Logo completo"
          className="object-contain"
          style={{
            height:   'auto',
            maxHeight: 80,
            width:    isExpanded ? 'auto' : 0,
            maxWidth: isExpanded ? 200 : 0,
            opacity:  isExpanded ? 1 : 0,
            transition: 'opacity 220ms ease 60ms, max-width 280ms cubic-bezier(0.4,0,0.2,1)',
            overflow: 'hidden',
          }}
        />
      </div>

      {/* ══════════════ NAVIGATION ══════════════ */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 custom-scrollbar select-none" style={{ scrollbarGutter: 'stable' }}>

        {/* Section label — only visible when expanded */}
        <div
          className="text-[9px] font-black tracking-[0.2em] text-[var(--text-muted)] uppercase overflow-hidden whitespace-nowrap pl-3"
          style={{
            maxHeight:  isExpanded ? 24 : 0,
            opacity:    isExpanded ? 1  : 0,
            marginBottom: isExpanded ? 8 : 0,
            transition: 'max-height 250ms ease, opacity 200ms ease, margin-bottom 250ms ease',
          }}
        >
          Participante
        </div>

        {/* ── Inicio ── */}
        <NavItem
          to="/dashboard"
          icon={<Home size={20} />}
          label="Inicio"
          active={location.pathname === '/dashboard' || location.pathname === '/'}
          isExpanded={isExpanded}
        />

        {/* ── Mis Proyectos ── */}
        <NavItem
          to="/projects"
          icon={<FolderKanban size={20} />}
          label="Mis Proyectos"
          active={location.pathname.startsWith('/projects')}
          isExpanded={isExpanded}
        />

        {/* ── Postulaciones dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsPostulacionesOpen(p => !p);
            }}
            title={!isExpanded ? 'Postulaciones' : undefined}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full mt-0.5',
              location.pathname.startsWith('/convocatorias')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
              <Megaphone size={20} />
            </span>
            <span
              className="flex-1 text-left whitespace-nowrap overflow-hidden"
              style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
            >
              Postulaciones
            </span>
            <ChevronDown
              size={14}
              className="shrink-0"
              style={{
                opacity:   isExpanded ? 1 : 0,
                transform: isPostulacionesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          <div style={{ maxHeight: (isExpanded && isPostulacionesOpen) ? 500 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="pl-4 pt-1 pb-1 space-y-0.5">
              {MOCK_CONVOCATORIAS.map((conv) => (
                <Link
                  key={conv.id}
                  to={`/convocatorias/${conv.id}`}
                  className={cn(
                    'flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-[var(--sidebar-item-hover-bg)]',
                    location.pathname === `/convocatorias/${conv.id}` && 'bg-[var(--color-brand-100)]'
                  )}
                >
                  <img src={conv.image} className="w-7 h-7 rounded-md object-cover shadow-sm shrink-0" alt="" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-bold text-[var(--text-primary)] truncate">{conv.title}</span>
                    <span className="text-[9px] text-[var(--text-muted)] truncate">{conv.area}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── Mi Equipo nested dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsEquipoOpen(p => !p);
            }}
            title={!isExpanded ? 'Mi Equipo' : undefined}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full mt-0.5',
              location.pathname.startsWith('/team')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
              <Users size={20} />
            </span>
            <span
              className="flex-1 text-left whitespace-nowrap overflow-hidden"
              style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
            >
              Mi Equipo
            </span>
            <ChevronDown
              size={14}
              className="shrink-0"
              style={{
                opacity:   isExpanded ? 1 : 0,
                transform: isEquipoOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          {/* Level 1: Projects list */}
          <div style={{ maxHeight: (isExpanded && isEquipoOpen) ? 800 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="pl-4 pt-1 pb-1 space-y-0.5">
              {MOCK_MY_TEAM_PROJECTS.map((project) => {
                const isProjectSelected = selectedProjectId === project.id;
                return (
                  <div key={project.id} className="flex flex-col">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleProjectClick(project.id);
                      }}
                      className={cn(
                        'flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-[var(--sidebar-item-hover-bg)] w-full text-left',
                        isProjectSelected && 'bg-[var(--color-brand-100)]/50'
                      )}
                    >
                      <img src={project.image} className="w-7 h-7 rounded-lg object-cover shadow-sm shrink-0" alt="" />
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className={cn('text-[11px] font-bold truncate', isProjectSelected ? 'text-[var(--color-brand-700)]' : 'text-[var(--text-primary)]')}>
                          {project.title}
                        </span>
                        <span className="text-[9px] text-[var(--text-muted)] truncate">{project.area}</span>
                      </div>
                      <ChevronRight
                        size={12}
                        className={cn('text-[var(--text-muted)] shrink-0 transition-transform duration-200', isProjectSelected && 'rotate-90 text-[var(--color-brand-600)]')}
                      />
                    </button>

                    {/* Level 2: Team sub-options */}
                    <div style={{ maxHeight: isProjectSelected ? 200 : 0, overflow: 'hidden', transition: 'max-height 250ms ease' }}>
                      <div className="pl-6 pt-1 pb-2 space-y-0.5">
                        <TeamSubItem to="/team/members" label="Miembros y roles"   active={location.pathname === '/team/members'} />
                        <TeamSubItem to="/team/chat"    label="Comunicación"        active={location.pathname === '/team/chat'}    />
                        <TeamSubItem to="/team/files"   label="Archivos del equipo" active={location.pathname === '/team/files'}   />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Simple nav items ── */}
        <NavItem to="/bitacoras" icon={<BookOpen size={20} />}    label="Bitácoras" isExpanded={isExpanded} />
        <NavItem to="/asesor"    icon={<GraduationCap size={20} />} label="Mi Asesor" isExpanded={isExpanded} />
        <NavItem to="/perfil"    icon={<UserCircle size={20} />}   label="Mi Perfil" isExpanded={isExpanded} />
      </nav>

      {/* ══════════════ PIN BUTTON (base) ══════════════ */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] px-2 py-2 bg-[var(--sidebar-bg)]">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsPinned(p => !p);
          }}
          title={isPinned ? 'Colapsar sidebar' : 'Mantener sidebar abierto'}
          className={cn(
            'flex items-center gap-3 w-full rounded-xl px-3 py-2.5 transition-colors',
            'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]',
            isPinned && 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
          )}
        >
          <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
            {isPinned ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </span>
          <span
            className="text-sm font-medium whitespace-nowrap overflow-hidden"
            style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
          >
            {isPinned ? 'Fijado' : 'Fijar Sidebar'}
          </span>
        </button>
      </div>
    </aside>
  );
}

/* ─── TeamSubItem ─── */
function TeamSubItem({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center gap-2 py-1.5 px-3 rounded-lg text-[11px] font-semibold transition-colors hover:bg-[var(--sidebar-item-hover-bg)]',
        active ? 'text-[var(--color-brand-700)] bg-[var(--color-brand-100)]/60' : 'text-[var(--text-muted)]'
      )}
    >
      <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', active ? 'bg-[var(--color-brand-700)]' : 'bg-slate-300')} />
      {label}
    </Link>
  );
}

/* ─── NavItem ─── */
function NavItem({
  to,
  icon,
  label,
  active,
  isExpanded,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  isExpanded: boolean;
}) {
  return (
    <Link
      to={to}
      title={!isExpanded ? label : undefined}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full mt-0.5',
        active
          ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
          : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
      )}
    >
      <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
        {icon}
      </span>
      <span
        className="whitespace-nowrap overflow-hidden"
        style={{
          opacity:   isExpanded ? 1 : 0,
          maxWidth:  isExpanded ? 180 : 0,
          transition: 'opacity 180ms ease, max-width 280ms ease',
        }}
      >
        {label}
      </span>
    </Link>
  );
}
