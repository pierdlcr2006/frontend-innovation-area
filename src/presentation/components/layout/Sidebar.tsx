import { type HTMLAttributes, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  FolderKanban,
  Megaphone,
  Users,
  GraduationCap,
  Settings,
  ChevronDown,
  PanelLeft,
  PanelLeftClose,
  Activity,
  Trophy,
  ClipboardList,
  KeyRound,
  UserCog,
  Layers3,
  CalendarDays
} from 'lucide-react';
import { cn } from '@shared/utils';
import { MOCK_CONVOCATORIAS } from '@presentation/mocks/mockData';
import { getUserProfile } from '@shared/roles';

/*
 * Sidebar — CDI Platform
 * • Rail mode (72px) por defecto — solo iconos + logo-2.png
 * • Se expande a 260px al pasar el cursor O cuando está "pinned"
 * • Logo swap: logo-2.png (colapsado) ↔ logo.png (expandido)
 * • Botón pin en la base del sidebar
 * • Mismo fondo que el Topbar: var(--sidebar-bg)
 * • React Router <Link> no re-monta el sidebar al navegar
 */

import { useUIStore } from '@infrastructure/store/useUIStore';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

const W_COLLAPSED = 72;
const W_EXPANDED  = 260;

interface SidebarProps extends HTMLAttributes<HTMLDivElement> {
  forceOpen?: boolean;
  onItemClick?: () => void;
}

export function Sidebar({ className, forceOpen = false, onItemClick, ...props }: SidebarProps) {
  const location = useLocation();
  const { sidebarPinned: isPinned, setSidebarPinned: setIsPinned } = useUIStore();
  const session = useAuthStore((state) => state.session);
  const roles = session?.user.roles ?? [];
  const isAdminProfile = getUserProfile(roles) === 'admin';

  const [isHovered, setIsHovered] = useState(false);

  const [isPlanOpen,           setIsPlanOpen]          = useState(false);
  const [isPostulacionesOpen, setIsPostulacionesOpen] = useState(false);
  const [isAdminProjectsOpen, setIsAdminProjectsOpen] = useState(() => location.pathname.startsWith('/admin/projects'));
  const [isAdminTeamsOpen,    setIsAdminTeamsOpen]    = useState(() => location.pathname.startsWith('/admin/teams'));
  const [isAdminEventsOpen,   setIsAdminEventsOpen]   = useState(() => location.pathname.startsWith('/admin/events'));
  const [isEquipoOpen,        setIsEquipoOpen]        = useState(false);
  const [isSeguimientoOpen,   setIsSeguimientoOpen]   = useState(false);
  const [isAsesorOpen,        setIsAsesorOpen]        = useState(false);

  const isExpanded = forceOpen || isPinned || isHovered;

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
        'bg-[var(--sidebar-bg)] flex flex-col z-40 overflow-hidden h-full',
        'border-r border-[var(--border-subtle)]',
        className
      )}
      {...props}
    >
      {/* ══════════════ LOGO AREA ══════════════ */}
      <div className={cn(
        'h-24 flex items-center shrink-0 border-b border-[var(--border-subtle)] overflow-hidden',
        isExpanded ? 'justify-start pl-5 pr-4' : 'justify-center px-4',
      )}>
        {/* logo-2.png: ícono solo — visible cuando colapsado */}
        <img
          src="/logo-2.png"
          alt="CDI"
          className="shrink-0 object-contain"
          style={{
            height: 56,
            width:  'auto',
            opacity:    isExpanded ? 0 : 1,
            position:   isExpanded ? 'absolute' : 'relative',
            transition: 'opacity 180ms ease',
            pointerEvents: 'none',
          }}
        />
        {/* logo.png: logo completo — visible cuando expandido (misma altura que el colapsado) */}
        <img
          src="/logo.png"
          alt="CDI Logo completo"
          className="object-contain"
          style={{
            height:   65,
            maxHeight: 65,
            width:    isExpanded ? 'auto' : 0,
            maxWidth: isExpanded ? 340 : 0,
            // Compensa el padding interno del PNG para alinear su ícono con la
            // columna de iconos del nav (ajustable si hace falta más/menos).
            marginLeft: isExpanded ? -14 : 0,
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
        </div>

        {isAdminProfile ? (
          <>
            <NavItem
              to="/dashboard"
              icon={<Home size={20} />}
              label="Dashboard"
              active={location.pathname === '/dashboard' || location.pathname === '/'}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />
            <NavItem
              to="/admin/users"
              icon={<UserCog size={20} />}
              label="Gestión de usuarios"
              active={location.pathname.startsWith('/admin/users')}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />
            <div className="flex flex-col">
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  if (isExpanded) setIsAdminProjectsOpen((current) => !current);
                }}
                title={!isExpanded ? 'Gestión de proyectos' : undefined}
                aria-expanded={isExpanded && isAdminProjectsOpen}
                className={cn(
                  'mt-0.5 flex h-10 w-full cursor-pointer items-center rounded-xl text-sm font-medium transition-all',
                  isExpanded ? 'gap-3 px-3' : 'justify-center',
                  location.pathname.startsWith('/admin/projects')
                    ? 'bg-[var(--color-brand-100)] text-[var(--sidebar-item-active-text)]'
                    : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="flex shrink-0 items-center justify-center" style={{ width: 20 }}>
                  <FolderKanban size={20} />
                </span>
                <span
                  className="flex-1 overflow-hidden whitespace-nowrap text-left"
                  style={{
                    opacity: isExpanded ? 1 : 0,
                    maxWidth: isExpanded ? 160 : 0,
                    transition: 'opacity 180ms ease, max-width 280ms ease',
                  }}
                >
                  Gestión de proyectos
                </span>
                <ChevronDown
                  size={14}
                  className="shrink-0"
                  style={{
                    display: isExpanded ? 'block' : 'none',
                    opacity: isExpanded ? 1 : 0,
                    transform: isAdminProjectsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'opacity 180ms ease, transform 280ms ease',
                  }}
                />
              </button>

              <div style={{ maxHeight: (isExpanded && isAdminProjectsOpen) ? 240 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
                <div className="ml-5.5 relative space-y-0.5 border-l border-[var(--border-default)] pb-2 pl-4 pt-1">
                  <TeamSubItem to="/admin/projects" label="Creación de proyecto" active={location.pathname === '/admin/projects'} onClick={onItemClick} />
                  <TeamSubItem to="/admin/projects/roadmap" label="Hojas de ruta" active={location.pathname === '/admin/projects/roadmap'} onClick={onItemClick} />
                  <TeamSubItem to="/admin/projects/documents" label="Documentos" active={location.pathname === '/admin/projects/documents'} onClick={onItemClick} />
                  <TeamSubItem to="/admin/projects/assignments" label="Asignación de proyectos" active={location.pathname === '/admin/projects/assignments'} onClick={onItemClick} />
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  if (isExpanded) setIsAdminTeamsOpen((current) => !current);
                }}
                title={!isExpanded ? 'Teams & Collaboration' : undefined}
                aria-expanded={isExpanded && isAdminTeamsOpen}
                className={cn(
                  'mt-0.5 flex h-10 w-full cursor-pointer items-center rounded-xl text-sm font-medium transition-all',
                  isExpanded ? 'gap-3 px-3' : 'justify-center',
                  location.pathname.startsWith('/admin/teams')
                    ? 'bg-[var(--color-brand-100)] text-[var(--sidebar-item-active-text)]'
                    : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="flex shrink-0 items-center justify-center" style={{ width: 20 }}>
                  <Users size={20} />
                </span>
                <span
                  className="flex-1 overflow-hidden whitespace-nowrap text-left"
                  style={{
                    opacity: isExpanded ? 1 : 0,
                    maxWidth: isExpanded ? 160 : 0,
                    transition: 'opacity 180ms ease, max-width 280ms ease',
                  }}
                >
                  Teams & Collaboration
                </span>
                <ChevronDown
                  size={14}
                  className="shrink-0"
                  style={{
                    display: isExpanded ? 'block' : 'none',
                    opacity: isExpanded ? 1 : 0,
                    transform: isAdminTeamsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'opacity 180ms ease, transform 280ms ease',
                  }}
                />
              </button>

              <div style={{ maxHeight: (isExpanded && isAdminTeamsOpen) ? 160 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
                <div className="ml-5.5 relative space-y-0.5 border-l border-[var(--border-default)] pb-2 pl-4 pt-1">
                  <TeamSubItem to="/admin/teams" label="Equipos" active={location.pathname === '/admin/teams'} onClick={onItemClick} />
                  <TeamSubItem
                    to="/admin/teams/participants"
                    label="Participantes"
                    active={location.pathname.startsWith('/admin/teams/participants')}
                    onClick={onItemClick}
                  />
                </div>
              </div>
            </div>
            <NavItem
              to="/admin/innovation-lines"
              icon={<Layers3 size={20} />}
              label="Líneas de innovación"
              active={location.pathname.startsWith('/admin/innovation-lines')}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />
            <div className="flex flex-col">
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  if (isExpanded) setIsAdminEventsOpen((current) => !current);
                }}
                title={!isExpanded ? 'Gestión de eventos' : undefined}
                aria-expanded={isExpanded && isAdminEventsOpen}
                className={cn(
                  'mt-0.5 flex h-10 w-full cursor-pointer items-center rounded-xl text-sm font-medium transition-all',
                  isExpanded ? 'gap-3 px-3' : 'justify-center',
                  location.pathname.startsWith('/admin/events')
                    ? 'bg-[var(--color-brand-100)] text-[var(--sidebar-item-active-text)]'
                    : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="flex shrink-0 items-center justify-center" style={{ width: 20 }}>
                  <CalendarDays size={20} />
                </span>
                <span
                  className="flex-1 overflow-hidden whitespace-nowrap text-left"
                  style={{
                    opacity: isExpanded ? 1 : 0,
                    maxWidth: isExpanded ? 160 : 0,
                    transition: 'opacity 180ms ease, max-width 280ms ease',
                  }}
                >
                  Gestión de eventos
                </span>
                <ChevronDown
                  size={14}
                  className="shrink-0"
                  style={{
                    display: isExpanded ? 'block' : 'none',
                    opacity: isExpanded ? 1 : 0,
                    transform: isAdminEventsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'opacity 180ms ease, transform 280ms ease',
                  }}
                />
              </button>

              <div style={{ maxHeight: (isExpanded && isAdminEventsOpen) ? 160 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
                <div className="ml-5.5 relative space-y-0.5 border-l border-[var(--border-default)] pb-2 pl-4 pt-1">
                  <TeamSubItem to="/admin/events" label="Creación de eventos" active={location.pathname === '/admin/events'} onClick={onItemClick} />
                  <TeamSubItem to="/admin/events/editions" label="Ediciones" active={location.pathname === '/admin/events/editions'} onClick={onItemClick} />
                </div>
              </div>
            </div>
            <NavItem
              to="/admin/postulaciones"
              icon={<ClipboardList size={20} />}
              label="Postulaciones"
              active={location.pathname.startsWith('/admin/postulaciones')}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />
            <NavItem
              to="/admin/access"
              icon={<KeyRound size={20} />}
              label="Roles y permisos"
              active={location.pathname.startsWith('/admin/access')}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />
          </>
        ) : (
          <>
            {/* ── Inicio ── */}
            <NavItem
              to="/dashboard"
              icon={<Home size={20} />}
              label="Inicio"
              active={location.pathname === '/dashboard' || location.pathname === '/'}
              isExpanded={isExpanded}
              onClick={onItemClick}
            />

        {/* ── Mis Proyectos ── */}
        <NavItem
          to="/projects"
          icon={<FolderKanban size={20} />}
          label="Mis Proyectos"
          active={location.pathname.startsWith('/projects')}
          isExpanded={isExpanded}
          onClick={onItemClick}
        />

        {/* ── Plan de Proyecto dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsPlanOpen(p => !p);
            }}
            title={!isExpanded ? 'Plan de Proyecto' : undefined}
            className={cn(
              'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
              isExpanded ? 'px-3 gap-3' : 'justify-center',
              location.pathname.startsWith('/plan')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
              <ClipboardList size={20} />
            </span>
            <span
              className="flex-1 text-left whitespace-nowrap overflow-hidden"
              style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
            >
              Plan de Proyecto
            </span>
            <ChevronDown
              size={14}
              className="shrink-0"
              style={{
                display:   isExpanded ? 'block' : 'none',
                opacity:   isExpanded ? 1 : 0,
                transform: isPlanOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          {/* Sub-options for Plan de Proyecto */}
          <div style={{ maxHeight: (isExpanded && isPlanOpen) ? 200 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="ml-5.5 pl-4 pt-1 pb-2 space-y-0.5 relative border-l border-[var(--border-default)]">
              <TeamSubItem to="/plan/cronograma" label="Cronograma" active={location.pathname === '/plan/cronograma'} onClick={onItemClick} />
              <TeamSubItem to="/plan/propuestas" label="Propuestas" active={location.pathname === '/plan/propuestas'} onClick={onItemClick} />
            </div>
          </div>
        </div>

        {/* ── Postulaciones dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsPostulacionesOpen(p => !p);
            }}
            title={!isExpanded ? 'Postulaciones' : undefined}
            className={cn(
              'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
              isExpanded ? 'px-3 gap-3' : 'justify-center',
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
                display:   isExpanded ? 'block' : 'none',
                opacity:   isExpanded ? 1 : 0,
                transform: isPostulacionesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          <div style={{ maxHeight: (isExpanded && isPostulacionesOpen) ? 500 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="ml-5.5 pl-4 pt-1 pb-1 space-y-0.5 relative border-l border-[var(--border-default)]">
              {MOCK_CONVOCATORIAS.map((conv) => (
                <Link
                  key={conv.id}
                  to={`/convocatorias/${conv.id}`}
                  onClick={onItemClick}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--sidebar-item-hover-bg)]',
                    location.pathname === `/convocatorias/${conv.id}` && 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                  )}
                >
                  <span className="truncate">{conv.title}</span>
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
              'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
              isExpanded ? 'px-3 gap-3' : 'justify-center',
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
                display:   isExpanded ? 'block' : 'none',
                opacity:   isExpanded ? 1 : 0,
                transform: isEquipoOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          {/* Sub-options directly under Mi Equipo */}
          <div style={{ maxHeight: (isExpanded && isEquipoOpen) ? 200 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="ml-5.5 pl-4 pt-1 pb-2 space-y-0.5 relative border-l border-[var(--border-default)]">
              <TeamSubItem to="/team/chat"    label="Comunicación"        active={location.pathname === '/team/chat'}    onClick={onItemClick} />
              <TeamSubItem to="/team/files"   label="Archivos del equipo" active={location.pathname === '/team/files'}   onClick={onItemClick} />
            </div>
          </div>
        </div>

        {/* ── Seguimiento dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsSeguimientoOpen(p => !p);
            }}
            title={!isExpanded ? 'Seguimiento' : undefined}
            className={cn(
              'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
              isExpanded ? 'px-3 gap-3' : 'justify-center',
              location.pathname.startsWith('/seguimiento')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
              <Activity size={20} />
            </span>
            <span
              className="flex-1 text-left whitespace-nowrap overflow-hidden"
              style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
            >
              Seguimiento
            </span>
            <ChevronDown
              size={14}
              className="shrink-0"
              style={{
                display:   isExpanded ? 'block' : 'none',
                opacity:   isExpanded ? 1 : 0,
                transform: isSeguimientoOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          {/* Sub-options directly under Seguimiento */}
          <div style={{ maxHeight: (isExpanded && isSeguimientoOpen) ? 200 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="ml-5.5 pl-4 pt-1 pb-2 space-y-0.5 relative border-l border-[var(--border-default)]">
              <TeamSubItem to="/seguimiento/bitacora" label="Bitácora"            active={location.pathname === '/seguimiento/bitacora'} onClick={onItemClick} />
              <TeamSubItem to="/seguimiento/diarios"  label="Diarios de progreso" active={location.pathname === '/seguimiento/diarios'}  onClick={onItemClick} />
            </div>
          </div>
        </div>

        {/* ── Simple nav items ── */}
        {/* ── Mi Asesor dropdown ── */}
        <div className="flex flex-col">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (isExpanded) setIsAsesorOpen(p => !p);
            }}
            title={!isExpanded ? 'Mi Asesor' : undefined}
            className={cn(
              'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
              isExpanded ? 'px-3 gap-3' : 'justify-center',
              location.pathname.startsWith('/asesor')
                ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-700)]'
                : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 flex items-center justify-center" style={{ width: 20 }}>
              <GraduationCap size={20} />
            </span>
            <span
              className="flex-1 text-left whitespace-nowrap overflow-hidden"
              style={{ opacity: isExpanded ? 1 : 0, maxWidth: isExpanded ? 160 : 0, transition: 'opacity 180ms ease, max-width 280ms ease' }}
            >
              Mi Asesor
            </span>
            <ChevronDown
              size={14}
              className="shrink-0"
              style={{
                display:   isExpanded ? 'block' : 'none',
                opacity:   isExpanded ? 1 : 0,
                transform: isAsesorOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'opacity 180ms ease, transform 280ms ease',
              }}
            />
          </button>

          {/* Sub-options for Mi Asesor */}
          <div style={{ maxHeight: (isExpanded && isAsesorOpen) ? 200 : 0, overflow: 'hidden', transition: 'max-height 300ms ease' }}>
            <div className="ml-5.5 pl-4 pt-1 pb-2 space-y-0.5 relative border-l border-[var(--border-default)]">
              <TeamSubItem to="/asesor/chat"     label="Comunicación"             active={location.pathname === '/asesor/chat'}     onClick={onItemClick} />
              <TeamSubItem to="/asesor/sesiones" label="Sesiones y actas"         active={location.pathname === '/asesor/sesiones'} onClick={onItemClick} />
            </div>
          </div>
        </div>
        <NavItem 
          to="/trayectoria" 
          icon={<Trophy size={20} />} 
          label="Mi trayectoria" 
          active={location.pathname === '/trayectoria'}
          isExpanded={isExpanded} 
          onClick={onItemClick} 
        />
            <NavItem to="/settings"  icon={<Settings size={20} />}     label="Configuración" isExpanded={isExpanded} onClick={onItemClick} />
          </>
        )}
      </nav>

      {/* ══════════════ PIN BUTTON (base) — Solo Desktop ══════════════ */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] px-2 py-3 bg-[var(--sidebar-bg)] hidden lg:block">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsPinned(!isPinned);
          }}
          title={isPinned ? 'Colapsar sidebar' : 'Mantener sidebar abierto'}
          className={cn(
            'flex items-center rounded-xl transition-all w-full h-10 cursor-pointer',
            isExpanded ? 'px-3 gap-3' : 'justify-center',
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
function TeamSubItem({
  to,
  label,
  active,
  disabled = false,
  onClick,
}: {
  to: string;
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        title="Próximamente"
        className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-disabled)]"
      >
        <span className="truncate">{label}</span>
      </span>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-3 py-2.5 px-3 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--sidebar-item-hover-bg)] w-full',
        active ? 'text-[var(--sidebar-item-active-text)] bg-[var(--color-brand-100)]' : 'text-[var(--sidebar-item-text)]'
      )}
    >
      <span className="truncate">{label}</span>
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
  onClick
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  isExpanded: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      title={!isExpanded ? label : undefined}
      className={cn(
        'flex items-center rounded-xl text-sm font-medium transition-all w-full mt-0.5 h-10 cursor-pointer',
        isExpanded ? 'px-3 gap-3' : 'justify-center',
        active
          ? 'bg-[var(--color-brand-100)] text-[var(--sidebar-item-active-text)]'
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
