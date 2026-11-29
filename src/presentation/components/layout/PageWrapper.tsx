import { type ReactNode, useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';
import { useUIStore } from '@infrastructure/store/useUIStore';

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  titleIcon?: ReactNode;
  breadcrumbs?: { label: string; href?: string; active?: boolean; onClick?: (e: any) => void }[];
  action?: ReactNode;
  fullWidth?: boolean;
  animateEntrance?: boolean;
}

export function PageWrapper({ children, className, title, subtitle, titleIcon, breadcrumbs, action, fullWidth, animateEntrance = true }: PageWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setHeaderBreadcrumbs = useUIStore((state) => state.setHeaderBreadcrumbs);

  // Publica los breadcrumbs en el header (Topbar). Se limpia al desmontar o al
  // cambiar de contenido. La clave evita actualizaciones en cada render.
  const breadcrumbsKey = breadcrumbs
    ? JSON.stringify(breadcrumbs.map((b) => [b.label, b.href, b.active]))
    : '';
  useEffect(() => {
    setHeaderBreadcrumbs(breadcrumbs ?? null);
    return () => setHeaderBreadcrumbs(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breadcrumbsKey]);

  useGSAP(() => {
    if (!animateEntrance || !containerRef.current) return;
    
    // Page entry animation
    gsap.timeline()
      .from(containerRef.current.querySelector('.page-header'), { 
        opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'all' 
      })
      .from(containerRef.current.querySelectorAll('.content-section'), { 
        opacity: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out', clearProps: 'all' 
      }, '-=0.3');
      
  }, { scope: containerRef, dependencies: [animateEntrance], revertOnUpdate: true });

  return (
    <div 
      ref={containerRef} 
      className={cn(
        'w-full text-[var(--text-primary)] transition-all', 
        !fullWidth ? 'max-w-[1400px] mx-auto p-4 md:p-6 lg:p-8' : 'p-0',
        className
      )}
    >
      {(title || subtitle || titleIcon || action) && (
        <div className={cn("page-header flex flex-col gap-4 mb-8", fullWidth ? "p-4 lg:p-6 pb-0 mb-3" : "")}>
          {(title || subtitle || titleIcon || action) && (
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  {titleIcon && <div className="shrink-0 flex items-center">{titleIcon}</div>}
                  {title && (
                    <h1 className="text-[var(--text-2xl)] md:text-[var(--text-3xl)] font-black text-[var(--text-primary)] tracking-[var(--tracking-tight)]">
                      {title}
                    </h1>
                  )}
                </div>
                {subtitle && (
                  <p className="text-[var(--text-muted)] mt-1 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                    <span className="w-8 h-px bg-[var(--text-primary)]" />
                    {subtitle}
                  </p>
                )}
              </div>
              {action && <div className="flex items-center gap-3">{action}</div>}
            </div>
          )}
        </div>
      )}
      <div className={cn("content-section", fullWidth ? "p-0" : "flex flex-col gap-6")}>
        {children}
      </div>
    </div>
  );
}
