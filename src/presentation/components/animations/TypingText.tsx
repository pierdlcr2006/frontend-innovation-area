/* src/components/animations/TypingText.tsx */
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@infrastructure/config/gsapConfig';
import { cn } from '@shared/utils';

interface TypingChunk {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
  tagName?: 'h1' | 'h2' | 'p' | 'span';
}

interface TypingTextProps {
  chunks: TypingChunk[];
  containerClassName?: string;
}

/**
 * TypingText (Sequence)
 * Animates multiple blocks of text sequentially with a single traveling cursor.
 * Corrects the "stuck cursor" and layout issues.
 */
export function TypingText({
  chunks,
  containerClassName = '',
}: TypingTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chunkRefs = useRef<(HTMLElement | null)[]>([]);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const [activeChunk, setActiveChunk] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useGSAP(() => {
    if (!containerRef.current || !cursorRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(prefersReducedMotion);

    if (prefersReducedMotion) {
      chunks.forEach((chunk, index) => {
        const el = chunkRefs.current[index];
        if (el) gsap.set(el, { text: chunk.text });
      });
      setActiveChunk(chunks.length - 1);
      return;
    }

    const tl = gsap.timeline();

    // Reset all chunks
    chunkRefs.current.forEach(ref => {
      if (ref) gsap.set(ref, { text: "" });
    });

    chunks.forEach((chunk, index) => {
      const el = chunkRefs.current[index];
      if (!el) return;

      // Move cursor to the current chunk's container before typing
      tl.call(() => setActiveChunk(index));

      tl.to(el, {
        duration: chunk.duration || 1,
        delay: chunk.delay || 0,
        text: {
          value: chunk.text,
          delimiter: "",
        },
        ease: "none",
        onUpdate: () => {
          // The cursor stays at the end of the flex container automatically 
          // because it's a sibling of the text span.
        }
      });

      // Optional pause between chunks
      if (index < chunks.length - 1) {
        tl.to({}, { duration: 0.3 });
      }
    });

    return () => tl.kill();
  }, { scope: containerRef, dependencies: [chunks] });

  return (
    <div ref={containerRef} className={cn("flex flex-col gap-4", containerClassName)}>
      {chunks.map((chunk, index) => {
        const Tag = chunk.tagName || 'span';
        return (
          <div key={index} className="relative inline-flex flex-wrap items-center">
            <Tag
              ref={(el) => {
                chunkRefs.current[index] = el;
              }}
              className={cn("whitespace-pre-wrap break-words", chunk.className)}
            />
            {activeChunk === index && (
              <span
                ref={cursorRef}
                className={cn(
                  "inline-block w-[3px] ml-1 bg-current",
                  !prefersReduced && "animate-typing-cursor",
                  // Dynamically adjust cursor height based on tag
                  chunk.tagName === 'h1' ? 'h-[0.9em]' : 'h-[1.1em]'
                )}
              />
            )}
          </div>
        );
      })}
      <style>{`
        @keyframes typing-cursor-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-typing-cursor {
          animation: typing-cursor-blink 0.8s step-end infinite;
        }
      `}</style>
    </div>
  );
}
