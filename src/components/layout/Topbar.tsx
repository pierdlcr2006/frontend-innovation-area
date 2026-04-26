import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, LogOut, User, Settings } from 'lucide-react';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge } from '../ui/Badge.tsx';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig.ts';

interface TopbarProps {
  onToggleSidebar?: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[var(--sidebar-bg)] border-b border-[var(--border-subtle)] flex items-center justify-between px-4 lg:px-8 shrink-0 z-30 sticky top-0">
      
      {/* Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 -ml-2 rounded-xl hover:bg-slate-100 transition-colors active:scale-95"
          onClick={onToggleSidebar}
          aria-label="Abrir menú de navegación"
        >
          <Menu size={24} />
        </button>
        
        <div className="hidden sm:flex items-center text-sm font-medium">
          <span className="text-[var(--text-primary)] font-bold">Dashboard</span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-4 lg:gap-6">
        
        <button className="relative text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[var(--color-danger)] rounded-full border-2 border-white" />
        </button>
        
        <div className="h-6 w-px bg-[var(--border-default)] hidden sm:block" />
        
        <div className="relative">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Badge variant="role" className="hidden sm:flex bg-[var(--color-participant)] text-white">
              Participante
            </Badge>
            <div className="relative">
              <Avatar fallback="JR" size="sm" className="ring-2 ring-transparent group-hover:ring-[var(--color-participant)]/30 transition-all" />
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
                className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-slate-50 mb-1">
                  <p className="text-sm font-bold text-[var(--text-primary)]">Jair Roman</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-medium">jair.roman@cdi.edu</p>
                </div>
                
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[var(--color-brand-500)] transition-colors">
                  <User size={16} />
                  Mi Perfil
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[var(--color-brand-500)] transition-colors">
                  <Settings size={16} />
                  Configuración
                </button>
                
                <div className="h-px bg-slate-50 my-1" />
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors font-bold"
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

