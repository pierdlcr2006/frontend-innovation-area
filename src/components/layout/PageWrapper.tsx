import { type ReactNode, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig.ts';
import { cn } from '../../lib/utils.ts';

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export function PageWrapper({ children, className, title }: PageWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!containerRef.current) return;
    
    // Page entry animation
    gsap.timeline()
      .from(containerRef.current.querySelector('.page-header'), { 
        opacity: 0, y: -24, duration: 0.5, ease: 'power3.out' 
      })
      .from(containerRef.current.querySelectorAll('.content-section'), { 
        opacity: 0, y: 20, stagger: 0.1, duration: 0.5, ease: 'power2.out' 
      }, '-=0.3');
      
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className={cn('w-full max-w-[1400px] mx-auto p-4 md:p-6 lg:p-8 text-[var(--text-primary)]', className)}>
      {title && (
        <div className="page-header mb-8">
          <h1 className="text-[var(--text-2xl)] md:text-[var(--text-3xl)] font-bold text-[var(--text-primary)] tracking-[var(--tracking-tight)]">
            {title}
          </h1>
        </div>
      )}
      <div className="flex flex-col gap-6">
        {children}
      </div>
    </div>
  );
}
