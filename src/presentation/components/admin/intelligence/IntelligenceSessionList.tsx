import { MessagesSquare, Plus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Spinner } from '../../ui/Spinner';
import { cn } from '@shared/utils';
import { formatDateTime } from './intelligenceLabels';
import type { ChatSession } from '@domain';

interface IntelligenceSessionListProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isLoading: boolean;
  disabled?: boolean;
  onSelect: (sessionId: string) => void;
  onNew: () => void;
}

/**
 * Panel lateral con el historial de sesiones de chat del usuario y la acción
 * para iniciar una conversación nueva.
 */
export function IntelligenceSessionList({
  sessions,
  activeSessionId,
  isLoading,
  disabled = false,
  onSelect,
  onNew,
}: IntelligenceSessionListProps) {
  return (
    <div className="flex h-full flex-col gap-[var(--space-3)]">
      <Button
        type="button"
        variant="navy"
        onClick={onNew}
        disabled={disabled}
        className="min-h-11 w-full gap-2 rounded-full normal-case"
      >
        <Plus size={16} aria-hidden="true" />
        Nueva conversación
      </Button>

      <div className="min-h-0 flex-1 space-y-[var(--space-2)] overflow-y-auto custom-scrollbar-minimal pr-0.5">
        {isLoading ? (
          <div className="flex items-center justify-center py-[var(--space-6)]">
            <Spinner size="md" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="px-[var(--space-2)] py-[var(--space-4)] text-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
            Aún no tienes conversaciones. Crea una nueva para empezar.
          </p>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <button
                key={session.id}
                type="button"
                onClick={() => onSelect(session.id)}
                className={cn(
                  'flex w-full flex-col items-start gap-1 rounded-[var(--radius-md)] border px-[var(--space-3)] py-[var(--space-2)] text-left transition-all backdrop-blur-sm',
                  isActive
                    ? 'border-[var(--color-brand-500)]/70 bg-[var(--color-brand-100)]/65'
                    : 'border-[var(--border-subtle)]/30 bg-[var(--surface-base)]/40 hover:bg-[var(--surface-subtle)]/50',
                )}
              >
                <span className="inline-flex w-full items-center gap-1.5">
                  <MessagesSquare size={13} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">
                    {session.title?.trim() || 'Conversación sin título'}
                  </span>
                </span>
                <span className="pl-5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-disabled)]">
                  {formatDateTime(session.updatedAt)}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
