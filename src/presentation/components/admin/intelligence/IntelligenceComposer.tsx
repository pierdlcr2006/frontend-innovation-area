import { useRef, useEffect, type ReactNode } from 'react';
import { SendHorizontal, Square, Plus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn } from '@shared/utils';

interface IntelligenceComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** Controles a la izquierda del pie (selector de alcance, conocimiento, etc.). */
  footerStart?: ReactNode;
  sendLabel?: string;
  variant?: 'default' | 'hero';
  onKnowledgeClick?: () => void;
  scopeSelect?: ReactNode;
}

/**
 * Caja de redacción del chat IA: textarea auto-ajustable + barra inferior con un
 * slot de controles (alcance) a la izquierda y el botón enviar/detener a la
 * derecha. Enter envía; Shift+Enter inserta salto de línea. La variante `hero`
 * la agranda para el estado inicial centrado.
 */
export function IntelligenceComposer({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  disabled = false,
  placeholder = '¿Qué quieres saber sobre los proyectos de innovación?',
  footerStart,
  sendLabel = 'Preguntar',
  variant = 'default',
  onKnowledgeClick,
  scopeSelect,
}: IntelligenceComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isHero = variant === 'hero';
  const maxHeight = isHero ? 220 : 180;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [value, maxHeight]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isStreaming && value.trim()) onSend();
    }
  };

  const canSend = Boolean(value.trim()) && !disabled;

  return (
    <div
      className={cn(
        'rounded-[var(--radius-xl)] border border-[var(--border-default)]/40 bg-[var(--surface-base)]/50 backdrop-blur-md shadow-[var(--shadow-card)] transition-all duration-200 focus-within:border-[var(--color-brand-500)] focus-within:ring-2 focus-within:ring-[var(--color-brand-500)]/15',
        isHero ? 'p-[var(--space-4)]' : 'p-[var(--space-2)]',
      )}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={1}
        disabled={disabled}
        aria-label="Escribe tu pregunta"
        className={cn(
          'w-full resize-none bg-transparent px-[var(--space-3)] font-medium leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60',
          isHero
            ? 'min-h-[72px] py-[var(--space-2)] text-[length:var(--text-base)]'
            : 'min-h-[44px] py-[var(--space-2)] text-[length:var(--text-sm)]',
        )}
      />

      {isHero ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)]/40 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Botón + para adjuntar conocimiento */}
            <button
              type="button"
              onClick={onKnowledgeClick}
              title="Seleccionar conocimiento indexado"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-default)]/30 bg-[var(--surface-base)]/40 text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]/60 hover:text-[var(--text-primary)] transition-all cursor-pointer backdrop-blur-sm"
            >
              <Plus size={16} />
            </button>

            {/* Alcance de selección (si se pasa) */}
            {scopeSelect && <div className="min-w-[130px] max-w-[200px]">{scopeSelect}</div>}
            {/* Si no se pasa scopeSelect pero hay footerStart, renderizarlo */}
            {!scopeSelect && footerStart && <div className="flex items-center gap-2">{footerStart}</div>}
          </div>

          <div className="flex items-center gap-3">
            {/* Botón de Enviar */}
            {isStreaming ? (
              <Button
                type="button"
                variant="outlined"
                onClick={onStop}
                className="min-h-10 rounded-full px-4 text-[length:var(--text-xs)] font-bold normal-case shrink-0 gap-1.5 cursor-pointer"
              >
                <Square size={13} aria-hidden="true" />
                Detener
              </Button>
            ) : (
              <Button
                type="button"
                variant="navy"
                onClick={onSend}
                disabled={!canSend}
                className={cn(
                  'min-h-10 rounded-full px-5 text-[length:var(--text-xs)] font-bold normal-case gap-1.5 transition-all shrink-0 cursor-pointer',
                  !canSend && 'opacity-40 cursor-not-allowed shadow-none',
                )}
              >
                <span>Analizar</span>
                <SendHorizontal size={13} aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-[var(--space-2)] flex items-center justify-between gap-[var(--space-2)]">
          <div className="flex min-w-0 items-center gap-[var(--space-2)]">{footerStart}</div>

          {isStreaming ? (
            <Button
              type="button"
              variant="outlined"
              onClick={onStop}
              className="min-h-11 shrink-0 gap-2 rounded-full px-[var(--space-4)] normal-case cursor-pointer"
            >
              <Square size={15} aria-hidden="true" />
              Detener
            </Button>
          ) : (
            <Button
              type="button"
              variant="navy"
              onClick={onSend}
              disabled={!canSend}
              className={cn(
                'min-h-11 shrink-0 gap-2 rounded-full px-[var(--space-5)] normal-case cursor-pointer',
                !canSend && 'opacity-50'
              )}
            >
              {sendLabel}
              <SendHorizontal size={15} aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
