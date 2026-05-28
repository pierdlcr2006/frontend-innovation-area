import { useRef } from 'react';
import { ProgressBar } from '../ui/ProgressBar.tsx';
import { cn } from '../../lib/utils.ts';

interface ProjectHeroProps {
  title: string;
  subtitle: string;
  image: string;
  progress: number;
  children?: React.ReactNode;
  compact?: boolean;
}

export function ProjectHero({ title, subtitle, image, progress, children, compact = false }: ProjectHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <section 
      ref={heroRef}
      className={cn(
        "relative rounded-[var(--radius-xl)] md:rounded-[32px] overflow-hidden shadow-[var(--shadow-elevated)] flex flex-col items-center text-[var(--text-inverse)]",
        compact ? "min-h-[250px] p-8 md:p-10 mb-0" : "min-h-[350px] sm:min-h-[450px] md:min-h-[500px] lg:h-[550px] p-4 sm:p-6 md:p-12 mb-8"
      )}
    >
      <img 
        src={image} 
        alt={title} 
        className="absolute inset-0 w-full h-full object-cover" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/60 to-black/90" />
      
      <div className={cn(
        "relative z-10 w-full flex flex-col items-center text-center",
        compact ? "mt-4" : "max-w-4xl mt-8 md:mt-12"
      )}>
        <h2 className={cn(
          "font-bold mb-2 tracking-tight drop-shadow-lg leading-tight",
          compact ? "text-2xl sm:text-3xl md:text-4xl" : "text-2xl sm:text-4xl md:text-6xl mb-4"
        )}>
          {title}
        </h2>
        <p className={cn(
          "text-[var(--text-inverse)]/90 font-medium drop-shadow-md px-4 leading-relaxed",
          compact ? "text-sm sm:text-base mb-6" : "text-base md:text-xl mb-8"
        )}>
          {subtitle}
        </p>
        
        <div className={cn(
          "w-full flex flex-col items-center gap-2",
          compact ? "max-w-xs mb-4" : "max-w-md mb-12 gap-3"
        )}>
          <ProgressBar 
            value={progress} 
            height="sm" 
            style={{ 
              '--progress-bg': 'color-mix(in srgb, var(--text-inverse) 20%, transparent)', 
              '--progress-fill': 'var(--text-inverse)' 
            } as React.CSSProperties} 
          />
          <span className={cn("font-bold", compact ? "text-lg" : "text-2xl")}>{progress}%</span>
        </div>
      </div>

      {/* Integrated Children (Timeline) */}
      <div className="relative z-20 w-full mt-auto">
        {children}
      </div>
    </section>
  );
}
