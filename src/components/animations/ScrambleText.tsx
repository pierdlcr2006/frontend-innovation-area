/* src/components/animations/ScrambleText.tsx */
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../../lib/gsapConfig';

interface ScrambleTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
  characters?: string;
}

export function ScrambleText({ 
  text, 
  delay = 0, 
  duration = 1.5, 
  className = '', 
  characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*()' 
}: ScrambleTextProps) {
  const elementRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (!elementRef.current) return;

    const chars = characters.split('');
    const targetText = text;

    const tl = gsap.timeline({ delay });

    tl.to({}, {
      duration,
      onUpdate: function () {
        const progress = this.progress();
        const revealedCount = Math.floor(targetText.length * progress);
        
        elementRef.current!.innerText = targetText
          .split('')
          .map((char, index) => {
            if (index < revealedCount) {
              return targetText[index];
            }
            if (char === ' ') return ' ';
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');
      },
      onComplete: () => {
        elementRef.current!.innerText = targetText;
      }
    });

    return () => tl.kill();
  }, { scope: elementRef, dependencies: [text] });

  return <span ref={elementRef} className={className}>{text}</span>;
}
