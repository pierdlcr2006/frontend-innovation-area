/* src/components/ui/InfiniteCarousel.tsx */
import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';

interface InfiniteCarouselProps {
  children: React.ReactNode[];
  speed?: number; // pixels per second or duration? let's use duration for one full cycle
  className?: string;
  gap?: number;
}

export function InfiniteCarousel({ 
  children, 
  speed = 40, // higher is slower if duration, but let's treat it as a factor
  className = '',
  gap = 20
}: InfiniteCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<gsap.core.Animation | null>(null);

  useGSAP(() => {
    if (!trackRef.current) return;

    const track = trackRef.current;
    const totalWidth = track.scrollWidth / 2; // Since we duplicate children

    // Create a seamless loop moving to the RIGHT
    // We start from -totalWidth and animate to 0
    gsap.set(track, { x: -totalWidth });
    
    animationRef.current = gsap.to(track, {
      x: 0,
      duration: totalWidth / speed,
      ease: 'none',
      repeat: -1,
    });

    return () => {
      animationRef.current?.kill();
    };
  }, { scope: containerRef, dependencies: [children.length, speed] });

  const handleMouseEnter = () => {
    animationRef.current?.pause();
  };

  const handleMouseLeave = () => {
    animationRef.current?.play();
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative overflow-hidden w-full rounded-[2.5rem] bg-[var(--surface-base)] border border-[var(--border-subtle)] shadow-[var(--shadow-xs)] p-6", 
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={trackRef}
        className="flex"
        style={{ gap: `${gap}px` }}
      >
        {/* Render children twice for seamless loop */}
        {children.map((child, idx) => (
          <div key={`original-${idx}`} className="flex-shrink-0">
            {child}
          </div>
        ))}
        {children.map((child, idx) => (
          <div key={`duplicate-${idx}`} className="flex-shrink-0">
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
