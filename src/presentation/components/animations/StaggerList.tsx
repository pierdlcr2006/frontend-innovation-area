import { type ReactNode, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';

interface StaggerListProps {
  children: ReactNode;
  stagger?: number;
  selector?: string;
  className?: string;
  delay?: number;
}

export function StaggerList({ 
  children, 
  stagger = 0.08, 
  selector = ':scope > *',
  className,
  delay = 0 
}: StaggerListProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!ref.current) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    gsap.from(ref.current.querySelectorAll(selector), {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 20,
      duration: prefersReducedMotion ? 0.05 : 0.5,
      stagger: prefersReducedMotion ? 0 : stagger,
      delay: prefersReducedMotion ? 0 : delay,
      ease: 'power2.out',
    });
  }, { scope: ref });

  return (
    <div ref={ref} className={cn('w-full', className)}>
      {children}
    </div>
  );
}
