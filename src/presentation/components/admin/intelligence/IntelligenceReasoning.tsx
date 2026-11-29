import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { cn } from '@shared/utils';

interface IntelligenceReasoningProps {
  /** Texto del razonamiento/fuente (puede traer markdown crudo). */
  text: string;
}

function clean(line: string): string {
  return line
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#`]/g, '')
    .trim();
}

/**
 * Desplegable "Razonamiento y fuente" dentro del mensaje del asistente: oculto
 * por defecto; al abrirlo muestra el texto del razonamiento (markdown limpio).
 */
export function IntelligenceReasoning({ text }: IntelligenceReasoningProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const paragraphs = text.split('\n').map(clean).filter(Boolean);

  // Al abrir, baja el scroll suavemente para mostrar el contenido desplegado
  // (tras la animación de altura). `block: 'nearest'` desplaza lo mínimo.
  useEffect(() => {
    if (!open) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    }, reduced ? 0 : 320);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <div ref={containerRef} className="mt-[var(--space-3)] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-xs)] font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <Lightbulb size={14} className="text-[var(--color-accent-600)]" aria-hidden="true" />
          Razonamiento y fuente
        </span>
        <ChevronDown size={15} className={cn('shrink-0 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              'space-y-1 border-t border-[var(--border-subtle)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-xs)] font-medium leading-5 text-[var(--text-secondary)] transition-opacity duration-300 motion-reduce:transition-none',
              open ? 'opacity-100' : 'opacity-0',
            )}
          >
            {paragraphs.map((p, i) => (
              <p key={i} className="break-words">{p}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
