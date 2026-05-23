import { cn } from '../../lib/utils.ts';

interface OptionCardProps {
  label: string;
  description?: string;
  image: string;
  isActive: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * OptionCard — Specialized card for navigation options in Trayectoria.
 * Features an immersive background image and high-contrast typography.
 */
export function OptionCard({ 
  label, 
  description, 
  image,
  isActive, 
  onClick, 
  className 
}: OptionCardProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative w-full h-24 rounded-[20px] transition-all duration-500 transform active:scale-[0.98] shrink-0 overflow-hidden group",
        isActive 
          ? "shadow-2xl shadow-[var(--text-primary)]/50" 
          : "hover:shadow-xl bg-slate-100",
        className
      )}
    >
      {/* Background Image */}
      <img 
        src={image} 
        alt={label}
        className={cn(
          "absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110",
          !isActive && "grayscale-[0.2] opacity-90"
        )}
      />

      {/* Overlay */}
      <div className={cn(
        "absolute inset-0 transition-colors duration-500",
        isActive ? "bg-slate-900/40" : "bg-slate-900/60 group-hover:bg-slate-900/50"
      )} />

      {/* Content */}
      <div className="absolute inset-0 p-5 flex flex-col justify-end text-left z-10">
        <span className={cn(
          "text-[9px] font-black uppercase tracking-[0.2em] mb-1 transition-colors",
          isActive ? "text-white" : "text-white/70"
        )}>
          {description}
        </span>
        <h3 className="text-sm font-black text-white uppercase tracking-wider truncate">
          {label}
        </h3>
      </div>

      {/* Active Indicator */}
      {isActive && (
        <div className="absolute top-4 right-4 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      )}
    </button>
  );
}
