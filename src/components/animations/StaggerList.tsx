import { type ReactNode, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig.ts';
import { cn } from '../../lib/utils.ts';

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
    
    gsap.from(ref.current.querySelectorAll(selector), {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger,
      delay,
      ease: 'power2.out',
    });
  }, { scope: ref });

  return (
    <div ref={ref} className={cn('w-full', className)}>
      {children}
    </div>
  );
}
