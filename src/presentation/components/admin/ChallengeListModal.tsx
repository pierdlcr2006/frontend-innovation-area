import { useCallback, useEffect, useState } from 'react';
import { Inbox, Target } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Loading } from '../ui/Spinner';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { AdminEmptyState } from './AdminEmptyState';
import { SCOPE_STATUS_LABELS, SCOPE_NEXT_ACTION } from './scopeStatus';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { EventChallenge } from '@domain';

interface ChallengeListModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editionId: string | null;
  editionName?: string;
  onChanged?: () => void;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

export function ChallengeListModal({ open, onOpenChange, editionId, editionName, onChanged }: ChallengeListModalProps) {
  const [items, setItems] = useState<EventChallenge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!editionId) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.events.listChallenges.execute(editionId, signal);
      if (signal?.aborted) return;
      setItems(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(errorMessage(err, 'No se pudieron cargar los retos.'));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [editionId]);

  useEffect(() => {
    if (!open || !editionId) return undefined;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [open, editionId, load]);

  const handleAction = async (challenge: EventChallenge, nextStatus: string) => {
    if (!editionId) return;
    setMutatingId(challenge.id);
    setError(null);
    try {
      await container.events.changeChallengeStatus.execute(editionId, challenge.id, nextStatus);
      await load();
      onChanged?.();
    } catch (err) {
      setError(errorMessage(err, 'No se pudo actualizar el estado del reto.'));
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[680px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="inline-flex items-center gap-2 text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            <Target size={20} aria-hidden="true" />
            Lista de retos
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Gestiona los retos{editionName ? <span className="font-bold text-[var(--text-primary)]"> de {editionName}</span> : ''} y cambia su estado.
          </ModalDescription>
        </ModalHeader>

        <div className="flex max-h-[70vh] flex-col gap-[var(--space-3)] overflow-y-auto custom-scrollbar-minimal px-[var(--space-6)] py-[var(--space-5)]">
          {error && <FeedbackAlert type="error" message={error} />}

          {isLoading ? (
            <Loading message="Cargando retos..." />
          ) : items.length === 0 ? (
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title="Sin retos"
              description="Aún no hay retos creados para esta edición."
              minHeightClassName="min-h-[200px]"
            />
          ) : (
            items.map((challenge) => {
              const action = SCOPE_NEXT_ACTION[challenge.status];
              const ActionIcon = action?.icon;
              return (
                <div
                  key={challenge.id}
                  className="flex items-start justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{challenge.title}</h3>
                      <Badge variant="neutral" size="sm" appearance="soft">{SCOPE_STATUS_LABELS[challenge.status] ?? challenge.status}</Badge>
                    </div>
                    {challenge.problemStatement && (
                      <p className="mt-1 line-clamp-2 break-words text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                        {challenge.problemStatement}
                      </p>
                    )}
                  </div>
                  {action ? (
                    <Button
                      type="button"
                      variant="navy"
                      size="sm"
                      disabled={mutatingId === challenge.id}
                      onClick={() => handleAction(challenge, action.status)}
                      className="min-h-10 shrink-0 gap-1.5 px-[var(--space-4)] normal-case tracking-normal"
                    >
                      {ActionIcon && <ActionIcon size={14} aria-hidden="true" />}
                      {mutatingId === challenge.id ? '...' : action.label}
                    </Button>
                  ) : (
                    <span className="shrink-0 self-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin acciones</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
