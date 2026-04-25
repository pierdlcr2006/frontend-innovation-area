import { type HTMLAttributes } from 'react';
import { LayoutDashboard, FolderKanban, MessageSquare, Award } from 'lucide-react';
import { cn } from '../../lib/utils.ts';

interface SidebarProps extends HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className, ...props }: SidebarProps) {
  return (
    <aside className={cn('bg-[var(--sidebar-bg)] flex flex-col shadow-[var(--shadow-sidebar)] z-40', className)} {...props}>
      <div className="h-30 flex items-center px-8 border-b border-[var(--border-subtle)] shrink-0">
        <img src="/logo.png" alt="CDI Logo" className="h-30 w-auto object-contain" />
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {/* Mocked Links for Participant Profile */}
        <div className="text-[10px] font-bold tracking-[var(--tracking-label)] text-[var(--text-muted)] uppercase mb-4 px-2">
          Participante
        </div>
        
        <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
        <SidebarItem icon={<FolderKanban size={18} />} label="Mi Proyecto" />
        <SidebarItem icon={<MessageSquare size={18} />} label="Mensajes" badge="2" />
        <SidebarItem icon={<Award size={18} />} label="Mis Logros" />
      </nav>
      
    </aside>

  );
}

function SidebarItem({ icon, label, active, badge }: { icon: React.ReactNode, label: string, active?: boolean, badge?: string }) {
  // Using participant color variable for the active state to align with design tokens
  return (
    <a
      href="#"
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
        active 
          ? 'bg-[var(--color-participant)]/10 text-[var(--color-participant)]' 
          : 'text-[var(--sidebar-item-text)] hover:bg-[var(--sidebar-item-hover-bg)] hover:text-[var(--text-primary)]'
      )}
    >
      <span className={cn(
        'flex items-center justify-center',
        active ? 'text-[var(--color-participant)]' : 'text-[var(--sidebar-item-icon)] group-hover:text-[var(--text-primary)]'
      )}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--color-participant)] text-white">
          {badge}
        </span>
      )}
    </a>
  );
}
