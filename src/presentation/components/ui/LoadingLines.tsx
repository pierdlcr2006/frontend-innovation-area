import { cn } from '@shared/utils';

interface LoadingLinesProps {
  /** Texto que se revela con el shimmer (por defecto "Pensando"). */
  label?: string;
  className?: string;
}

/**
 * Loader tipo "loading-lines": las letras se revelan a través de un shimmer de
 * acento que barre detrás de una máscara de líneas verticales. Adaptado del
 * componente de 21st.dev (ruhith369/loading-lines) al sistema de tokens del CDI
 * y a una escala compacta para el chat IA. Respeta `prefers-reduced-motion`
 * (mostrando el texto estático y sin el barrido).
 */
export function LoadingLines({ label = 'Pensando', className }: LoadingLinesProps) {
  const letters = label.split('');

  return (
    <div
      role="status"
      aria-label={`${label}…`}
      className={cn(
        'relative inline-flex select-none items-center justify-center font-[var(--font-display)] text-[length:var(--text-sm)] font-bold text-[var(--text-muted)]',
        className,
      )}
    >
      {/* Letras animadas (en reduced-motion quedan visibles y estáticas) */}
      {letters.map((letter, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="relative z-[2] inline-block whitespace-pre opacity-0 animate-[loadingLineLetter_4s_linear_infinite] motion-reduce:animate-none motion-reduce:opacity-100"
          style={{ animationDelay: `${0.1 + idx * 0.105}s` }}
        >
          {letter}
        </span>
      ))}

      {/* Shimmer de acento tras la máscara de líneas verticales */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] [mask:repeating-linear-gradient(90deg,transparent_0,transparent_5px,black_6px,black_7px)] motion-reduce:hidden"
      >
        <div className="absolute inset-0 [background-image:radial-gradient(circle_at_50%_50%,var(--color-accent-400)_0%,transparent_50%),radial-gradient(circle_at_45%_50%,var(--color-accent-600)_0%,transparent_45%),radial-gradient(circle_at_55%_50%,var(--color-brand-400)_0%,transparent_45%)] [mask:radial-gradient(circle_at_50%_50%,transparent_0%,transparent_10%,black_25%)] animate-[loadingLineSweep_2s_infinite_alternate_cubic-bezier(0.6,0.8,0.5,1),loadingLineOpacity_4s_infinite]" />
      </div>
    </div>
  );
}

export default LoadingLines;
