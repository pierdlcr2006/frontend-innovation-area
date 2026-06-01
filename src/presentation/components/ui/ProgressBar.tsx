import { type HTMLAttributes, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  height?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function ProgressBar({ value, height = 'md', showLabel = false, className, ...props }: ProgressBarProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (progressRef.current) {
      gsap.to(progressRef.current, {
        width: `${Math.min(Math.max(value, 0), 100)}%`,
        duration: 1,
        ease: 'power3.out',
      });
    }
  }, { dependencies: [value], scope: containerRef });

  return (
    <div ref={containerRef} className={cn('w-full flex flex-col gap-2', className)} {...props}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <span>Progreso</span>
          <span className="text-[var(--text-primary)]">{value}%</span>
        </div>
      )}
      <div 
        className={cn(
          'w-full bg-[var(--progress-bg)] rounded-[var(--progress-radius)] overflow-hidden',
          {
            'h-0.5': height === 'xs',
            'h-1': height === 'sm',
            'h-2': height === 'md',
            'h-3': height === 'lg',
          }
        )}
      >
        <div 
          ref={progressRef}
          className="h-full bg-[var(--progress-fill)] rounded-[var(--progress-radius)]"
          style={{ width: '0%' }}
        />
      </div>
    </div>
  );
}
