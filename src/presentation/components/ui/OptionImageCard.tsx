import type { ReactNode } from 'react';
import { cn } from '@shared/utils';

interface OptionImageCardProps {
  title: string;
  subtitle?: string;
  image?: string;
  cover?: ReactNode;
  isActive: boolean;
  onClick: () => void;
  activeIndicatorColor?: 'white' | 'emerald' | string;
  className?: string;
}

export function OptionImageCard({
  title,
  subtitle,
  image,
  cover,
  isActive,
  onClick,
  activeIndicatorColor = 'white',
  className,
}: OptionImageCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "relative w-full h-24 rounded-[20px] transition-all duration-500 transform active:scale-[0.98] shrink-0 overflow-hidden group border-2",
        isActive
          ? "border-transparent shadow-[var(--shadow-elevated)] scale-[1.02]"
          : "border-transparent hover:shadow-[var(--shadow-card)] hover:border-[var(--border-subtle)] bg-[var(--surface-subtle)]",
        className
      )}
    >
      {/* Background Image */}
      {cover ?? <img
        src={image}
        alt=""
        className={cn(
          "absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110",
          !isActive && "grayscale-[0.2] opacity-90"
        )}
      />}

      {/* Overlay */}
      <div className={cn(
        "absolute inset-0 transition-colors duration-500",
        isActive ? "bg-[var(--color-brand-900)]/45" : "bg-[var(--color-brand-900)]/65 group-hover:bg-[var(--color-brand-900)]/55"
      )} />

      {/* Content */}
      <div className="absolute inset-0 p-5 flex flex-col justify-end text-left z-10">
        {subtitle && (
          <span className={cn(
            "text-[9px] font-black uppercase tracking-[0.2em] mb-1 transition-colors",
            isActive ? "text-white" : "text-white/70"
          )}>
            {subtitle}
          </span>
        )}
        <h3 className="text-sm font-black text-white uppercase tracking-wider truncate">
          {title}
        </h3>
      </div>

      {/* Active Indicator */}
      {isActive && (
        <div
          className="absolute top-4 right-4 size-3 rounded-full ring-2 ring-[var(--text-inverse)]"
          style={{
            backgroundColor: activeIndicatorColor === 'white' ? '#ffffff' : activeIndicatorColor === 'emerald' ? '#10b981' : activeIndicatorColor,
            boxShadow: activeIndicatorColor === 'white'
              ? '0 0 10px rgba(255,255,255,0.8)'
              : `0 0 8px ${activeIndicatorColor === 'emerald' ? 'rgba(16,185,129,0.8)' : activeIndicatorColor}`,
          }}
        />
      )}
    </button>
  );
}
