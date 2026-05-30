import { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, LogOut, User, Settings } from 'lucide-react';
import { Avatar } from '../ui/Avatar.tsx';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig.ts';
import { cn } from '../../lib/utils.ts';
import { getUserProfile } from '../../lib/roles.ts';
import { useAuthStore } from '../../store/useAuthStore.ts';
import * as authApi from '../../features/auth/api/authApi.ts';
import { TourHelpButton } from '../onboarding/TourHelpButton.tsx';
import { getOnboardingTourByPath } from '../../lib/onboardingTours.ts';


interface TopbarProps {
  onToggleSidebar?: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { 
      id: 1, 
      title: 'Próxima fecha límite', 
      message: 'La Etapa 2 de Energía Renovable vence en 2 días.', 
      time: 'Hace 5 min',
      type: 'deadline',
      isRead: false
    },
    { 
      id: 2, 
      title: 'Acta aprobada', 
      message: 'Tu acta de la sesión 1 ha sido validada por el Dr. Ramírez.', 
      time: 'Hace 2 horas',
      type: 'approval',
      isRead: false
    }
  ]);
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const hasUnread = notifications.some(n => !n.isRead);
  const isAdminProfile = getUserProfile(session?.user.roles ?? []) === 'admin';
  const sectionTitle = location.pathname.startsWith('/admin/users')
    ? 'Gestión de usuarios'
    : location.pathname.startsWith('/admin/access')
      ? 'Roles y permisos'
      : location.pathname.startsWith('/admin/projects')
        ? location.pathname.startsWith('/admin/projects/documents')
          ? 'Documentos de proyectos'
          : location.pathname.startsWith('/admin/projects/roadmap')
            ? 'Hoja de ruta de proyectos'
            : 'Gestión de proyectos'
        : location.pathname.startsWith('/admin/teams/participants')
          ? 'Participantes'
          : location.pathname.startsWith('/admin/teams')
            ? 'Equipos'
            : location.pathname.startsWith('/admin/innovation-lines')
              ? 'Líneas de innovación'
              : isAdminProfile
                ? 'Dashboard admin'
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

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    // Simulating clearing after read for better UX if preferred, 
    // or just keeping them with read status. 
    // I'll keep them but mark as read.
  };

  useGSAP(() => {
    if (isMenuOpen) {
      gsap.fromTo(menuRef.current, 
        { opacity: 0, y: -10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power2.out' }
      );
    }
  }, { dependencies: [isMenuOpen] });

  useGSAP(() => {
    if (isNotificationsOpen) {
      gsap.fromTo(notificationsRef.current, 
        { opacity: 0, y: -10, scale: 0.95, transformOrigin: 'top right' },
        { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'expo.out' }
      );
    }
  }, { dependencies: [isNotificationsOpen] });

  const handleLogout = () => {
    const activeSession = session;

    setIsMenuOpen(false);
    clearSession();

    if (activeSession) {
      void authApi.logout(activeSession.refreshToken, activeSession.accessToken).catch(() => undefined);
    }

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
        
        <div className="hidden sm:flex items-center gap-3 text-sm font-medium">
          <span className="text-[var(--text-primary)] font-bold">{sectionTitle}</span>
          {tourDef && (
            <TourHelpButton 
              tourKey={tourDef.key} 
              label={`Repetir guía de ${sectionTitle.toLowerCase()}`}
            />
          )}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-4 lg:gap-6">
        
        <div className="relative">
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-2 rounded-full hover:bg-[var(--surface-subtle)]"
          >
            <Bell size={20} />
            {hasUnread && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-[var(--color-danger)] rounded-full border-2 border-[var(--surface-base)]" />
            )}
          </button>

          {isNotificationsOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsNotificationsOpen(false)}
              />
              <div 
                ref={notificationsRef}
                className="absolute right-0 mt-3 w-80 bg-[var(--surface-base)] rounded-3xl shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] z-50 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--surface-subtle)]/50">
                  <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Notificaciones</h3>
                  {hasUnread && (
                    <span className="text-[10px] font-bold bg-[var(--color-brand-50)] px-2 py-0.5 rounded-full">NUEVAS</span>
                  )}
                </div>
                
                <div className="max-h-[350px] overflow-y-auto custom-scrollbar-minimal">
                  {notifications.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-xs text-[var(--text-muted)] italic">No tienes notificaciones</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id}
                        className={cn(
                          "px-6 py-4 hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors border-b border-[var(--border-subtle)] last:border-0",
                          !notif.isRead && "bg-[var(--color-brand-50)]/30"
                        )}
                        onClick={() => {
                          setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
                        }}
                      >
                        <div className="flex gap-3">
                          <div className={cn(
                            "w-2 h-2 rounded-full mt-1.5 shrink-0",
                            notif.type === 'deadline' ? "bg-amber-500" : "bg-emerald-500",
                            notif.isRead && "opacity-30"
                          )} />
                          <div className="flex flex-col gap-1">
                            <p className={cn(
                              "text-xs text-[var(--text-primary)]",
                              !notif.isRead ? "font-bold" : "font-medium opacity-60"
                            )}>
                              {notif.title}
                            </p>
                            <p className={cn(
                              "text-[11px] text-[var(--text-muted)] leading-relaxed",
                              notif.isRead && "opacity-60"
                            )}>
                              {notif.message}
                            </p>
                            <span className="text-[9px] font-medium text-[var(--text-muted)] mt-1">{notif.time}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                <button 
                  onClick={markAllAsRead}
                  disabled={!hasUnread}
                  className="w-full py-3 text-[10px] font-black text-center text-[var(--text-primary)] uppercase tracking-[0.2em] hover:bg-[var(--surface-subtle)] transition-colors border-t border-[var(--border-subtle)] disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {hasUnread ? 'Marcar todas como leídas' : 'Todo leído'}
                </button>
              </div>
            </>
          )}
        </div>
        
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
