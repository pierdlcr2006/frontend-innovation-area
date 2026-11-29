/* src/hooks/useGSAPTimeline.ts */
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';

/**
 * Hook para manejar timelines de GSAP con cleanup automático en React.
 * @param animationFn - Función que recibe (tl, containerRef)
 * @param deps - Dependencias de React
 */
export function useGSAPTimeline(
  animationFn: (tl: gsap.core.Timeline, containerRef: React.RefObject<HTMLDivElement | null>) => void,
  deps: any[] = []
) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!containerRef.current) return;
    const tl = gsap.timeline();
    animationFn(tl, containerRef);
    return () => {
      tl.kill();
    };
  }, { scope: containerRef, dependencies: deps });

  return containerRef;
}
