import { cn } from '../../lib/utils.ts';

interface ProjectSelectionCardProps {
  project: {
    id: string;
    title: string;
    area: string;
    image: string;
  };
  isActive: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * ProjectSelectionCard — Reusable card for selecting projects in right sidebars.
 * Used in Chat and Files pages.
 */
export function ProjectSelectionCard({ project, isActive, onClick, className }: ProjectSelectionCardProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative w-full h-24 rounded-[20px] transition-all transform active:scale-[0.98] shrink-0 border-2 overflow-hidden",
        isActive 
          ? "border-[var(--color-brand-600)] shadow-lg shadow-brand-500/20" 
          : "border-transparent hover:shadow-md hover:border-slate-200 bg-slate-50",
        className
      )}
    >
      {/* Background Image */}
      <img 
        src={project.image} 
        alt={project.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      {/* Overlay */}
      <div className={cn(
        "absolute inset-0 transition-colors",
        isActive ? "bg-slate-900/40" : "bg-slate-900/60 group-hover:bg-slate-900/50"
      )} />
      
      {/* Content */}
      <div className="absolute inset-0 p-4 flex flex-col justify-end text-left">
        <span className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">{project.area}</span>
        <h3 className="text-sm font-bold text-white truncate">{project.title}</h3>
      </div>

      {/* Active Indicator */}
      {isActive && (
        <div className="absolute top-3 right-3 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
      )}
    </button>
  );
}
