import { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, User, Settings } from 'lucide-react';
import { Avatar } from '../ui/Avatar.tsx';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useUIStore } from '@infrastructure/store/useUIStore';
import { useLogout } from '../../hooks/auth/useLogout.ts';
import { TourHelpButton } from '../onboarding/TourHelpButton.tsx';
import { Breadcrumbs } from '../ui/Breadcrumbs.tsx';
import { NotificationBell } from '../notifications/NotificationBell.tsx';
import { getOnboardingTourByPath } from '@presentation/mocks/onboardingTours';


interface TopbarProps {
  onToggleSidebar?: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const headerBreadcrumbs = useUIStore((state) => state.headerBreadcrumbs);
  const logout = useLogout();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const sectionTitle = location.pathname.startsWith('/admin/users')
    ? 'Gestión de usuarios'
    : location.pathname.startsWith('/admin/access')
      ? 'Matriz de permisos'
      : location.pathname.startsWith('/admin/roles')
        ? 'Roles'
        : location.pathname.startsWith('/admin/projects')
        ? location.pathname.startsWith('/admin/projects/documents')
          ? 'Documentos'
          : location.pathname.startsWith('/admin/projects/roadmap')
            ? 'Hojas de ruta'
            : location.pathname.startsWith('/admin/projects/assignments')
              ? 'Asignación de proyectos'
              : 'Proyectos'
        : location.pathname.startsWith('/admin/teams/participants')
          ? 'Participantes'
          : location.pathname.startsWith('/admin/teams')
            ? 'Equipos'
            : location.pathname.startsWith('/admin/innovation-lines')
              ? 'Líneas de innovación'
              : location.pathname.startsWith('/admin/reports')
                ? 'Reportes'
                : location.pathname.startsWith('/my-teams')
                  ? 'Mis equipos'
                  : location.pathname.startsWith('/notifications')
                  ? 'Notificaciones'
                  : 'Dashboard';

  const tourDef = getOnboardingTourByPath(location.pathname);

  const userName = session?.user.fullName ?? 'Usuario CDI';
  const userEmail = session?.user.email ?? 'usuario@cdi.edu';
  const userInitials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'CD';

  useGSAP(() => {
    if (isMenuOpen) {
      gsap.fromTo(menuRef.current, 
        { opacity: 0, y: -10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power2.out' }
      );
    }
  }, { dependencies: [isMenuOpen] });

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="h-20 bg-[var(--sidebar-bg)] border-b border-[var(--border-subtle)] flex items-center justify-between px-4 lg:px-8 shrink-0 z-30 sticky top-0">
      
      {/* Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 -ml-2 rounded-xl hover:bg-[var(--surface-subtle)] transition-colors active:scale-95"
          onClick={onToggleSidebar}
          aria-label="Abrir menú de navegación"
        >
          <Menu size={24} />
        </button>
        
        {headerBreadcrumbs && headerBreadcrumbs.length > 0 && (
          <div className={location.pathname === '/team/chat' ? 'flex items-center' : 'hidden items-center sm:flex'}>
            <Breadcrumbs items={headerBreadcrumbs} />
          </div>
        )}
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-4 lg:gap-6">

        {tourDef && (
          <TourHelpButton
            tourKey={tourDef.key}
            label={`Repetir guía de ${sectionTitle.toLowerCase()}`}
          />
        )}

        <NotificationBell />

        <div className="h-6 w-px bg-[var(--border-default)] hidden sm:block" />
        
        <div className="relative">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="relative">
              <Avatar fallback={userInitials} size="sm" className="ring-2 ring-transparent group-hover:ring-[var(--color-brand-600)]/30 transition-all" />
            </div>
          </div>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsMenuOpen(false)}
              />
              <div 
                ref={menuRef}
                className="absolute right-0 mt-3 w-56 bg-[var(--surface-base)] rounded-2xl shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] py-2 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] mb-1">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{userName}</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-medium">{userEmail}</p>
                </div>
                
                <button 
                  onClick={() => {
                    navigate('/profile');
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--color-brand-700)] transition-colors text-left"
                >
                  <User size={16} />
                  Mi Perfil
                </button>
                <button 
                  onClick={() => {
                    // Navigate to settings if implemented, or just close the menu
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--color-brand-700)] transition-colors text-left"
                >
                  <Settings size={16} />
                  Configuración
                </button>
                
                <div className="h-px bg-[var(--border-subtle)] my-1" />
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] transition-colors font-bold"
                >
                  <LogOut size={16} />
                  Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
