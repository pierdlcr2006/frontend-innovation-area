import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { SearchInput } from '../ui/SearchInput.tsx';

interface ContextSidebarProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * ContextSidebar — Simplified version to be embedded within other sidebars.
 * Based on the "Image 2" design, adapted to Light Theme.
 */
export function ContextSidebar({
  title,
  subtitle,
  icon: Icon,
  searchPlaceholder = "Buscar...",
  searchValue,
  onSearchChange,
  children,
  className
}: ContextSidebarProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Header Area */}
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-default)] flex items-center justify-center text-[var(--color-brand-700)] shadow-sm">
            <Icon size={24} />
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight truncate">{title}</h2>
            {subtitle && <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider truncate">{subtitle}</p>}
          </div>
        </div>

        {/* Search */}
        <SearchInput 
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          className="h-10 rounded-xl"
          containerClassName="group"
        />
      </div>

      {/* Sections & Items */}
      <div className="flex flex-col gap-6">
        {children}
      </div>
    </div>
  );
}

/** 
 * Sub-component for sidebar sections 
 */
export function ContextSidebarSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="px-2 text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em]">{title}</h3>
      <div className="flex flex-col gap-1">
        {children}
      </div>
    </div>
  );
}

/**
 * Sub-component for sidebar items
 */
interface ContextSidebarItemProps {
  icon?: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  badge?: string | number;
}

export function ContextSidebarItem({ 
  icon, 
  label, 
  active, 
  onClick,
  badge 
}: ContextSidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between gap-3 px-3 py-3 rounded-2xl transition-all duration-300 group text-left border",
        active 
          ? "bg-[var(--surface-subtle)] border-[var(--border-default)] shadow-sm" 
          : "bg-transparent border-transparent hover:bg-[var(--surface-subtle)]/50"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <div className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all",
            active ? "bg-[var(--color-brand-700)] text-white shadow-md shadow-brand-500/20" : "bg-[var(--surface-subtle)] text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
          )}>
            {icon}
          </div>
        )}
        <span className={cn(
          "text-sm font-bold truncate transition-colors",
          active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
        )}>
          {label}
        </span>
      </div>
      {badge !== undefined && (
        <span className={cn(
          "px-1.5 py-0.5 rounded-md text-[10px] font-black min-w-[20px] text-center transition-colors",
          active ? "bg-[var(--border-strong)] text-[var(--text-secondary)]" : "bg-[var(--surface-subtle)] text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
        )}>
          {badge}
        </span>
      )}
    </button>
  );
}
