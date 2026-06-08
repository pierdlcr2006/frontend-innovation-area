import { useCallback, useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Loading } from '../ui/Spinner';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { CancelButton } from '../ui/CancelButton';
import { SCOPE_STATUS_LABELS, SCOPE_NEXT_ACTION } from './scopeStatus';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { EventCall } from '@domain';

interface CallManageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editionId: string | null;
  editionName?: string;
  onChanged?: () => void;
}

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

export function CallManageModal({ open, onOpenChange, editionId, editionName, onChanged }: CallManageModalProps) {
  const [call, setCall] = useState<EventCall | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!editionId) return;
    setIsLoading(true);
    setError(null);
    try {
      const calls = await container.events.listCalls.execute(editionId, signal);
      if (signal?.aborted) return;
      setCall(calls?.[0] ?? null);
    } catch (err) {
      if (signal?.aborted) return;
      setError(errorMessage(err, 'No se pudo cargar la convocatoria.'));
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

  const handleAction = async (nextStatus: string) => {
    if (!editionId || !call) return;
    setIsMutating(true);
    setError(null);
    try {
      await container.events.changeCallStatus.execute(editionId, call.id, nextStatus);
      await load();
      onChanged?.();
    } catch (err) {
      setError(errorMessage(err, 'No se pudo actualizar el estado de la convocatoria.'));
    } finally {
      setIsMutating(false);
    }
  };

  const action = call ? SCOPE_NEXT_ACTION[call.status] : undefined;
  const ActionIcon = action?.icon;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[560px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="inline-flex items-center gap-2 text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            <Megaphone size={20} aria-hidden="true" />
            Gestionar convocatoria
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Administra la convocatoria{editionName ? <span className="font-bold text-[var(--text-primary)]"> de {editionName}</span> : ''}.
          </ModalDescription>
        </ModalHeader>

        <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)]">
          {error && <FeedbackAlert type="error" message={error} />}

          {isLoading ? (
            <Loading message="Cargando convocatoria..." />
          ) : !call ? (
            <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">No hay convocatoria para esta edición.</p>
          ) : (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{call.title}</h3>
                <Badge variant="neutral" size="sm" appearance="soft">{SCOPE_STATUS_LABELS[call.status] ?? call.status}</Badge>
              </div>
              {call.description && (
                <p className="mt-2 break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)]">{call.description}</p>
              )}
              {(call.startDate || call.endDate) && (
                <p className="mt-2 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                  {formatDate(call.startDate)} — {formatDate(call.endDate)}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
          <CancelButton type="button" onClick={() => onOpenChange(false)}>Cerrar</CancelButton>
          {action && (
            <Button type="button" variant="navy" disabled={isMutating} onClick={() => handleAction(action.status)} className="min-h-11 gap-2 rounded-full px-6 normal-case tracking-normal">
              {ActionIcon && <ActionIcon size={16} aria-hidden="true" />}
              {isMutating ? 'Guardando...' : `${action.label} convocatoria`}
            </Button>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
