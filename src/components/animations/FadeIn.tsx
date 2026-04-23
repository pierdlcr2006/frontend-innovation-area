/* src/components/animations/FadeIn.tsx */
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
}

export function FadeIn({ children, delay = 0, y = 20, x = 0, className = '' }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(ref.current, {
      opacity: 0,
      y,
      x,
      duration: 0.8,
      delay,
      ease: 'power3.out',
    });
  }, { scope: ref });

  return <div ref={ref} className={className}>{children}</div>;
}
