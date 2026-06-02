import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { AdminSelectField } from './AdminSelectField';
import type { EventEditionListItem } from '@domain';

interface EventEditionStatusModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  edition: EventEditionListItem | null;
  isSaving: boolean;
  onSubmit: (status: string) => Promise<unknown>;
}

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierta' },
  { value: 'CLOSED', label: 'Cerrada' },
  { value: 'ARCHIVED', label: 'Archivada' },
];

export function EventEditionStatusModal({ open, onOpenChange, edition, isSaving, onSubmit }: EventEditionStatusModalProps) {
  const [status, setStatus] = useState(edition?.status ?? 'DRAFT');

  useEffect(() => {
    if (open) setStatus(edition?.status ?? 'DRAFT');
  }, [open, edition]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!status) return;
    const result = await onSubmit(status);
    if (result !== null) {
      onOpenChange(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[480px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Editar estado
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Cambia el estado del ciclo de vida de la edición
            {edition ? <span className="font-bold text-[var(--text-primary)]"> {edition.name}</span> : ''}.
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-[var(--space-6)] py-[var(--space-5)]">
            <AdminSelectField
              label="Estado"
              value={status}
              options={STATUS_OPTIONS}
              onChange={(value) => setStatus(value)}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              labelClassName="font-semibold"
            />
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>
              Cancelar
            </CancelButton>
            <Button
              type="submit"
              variant="navy"
              disabled={isSaving}
              className="min-h-11 gap-2 rounded-full px-6 normal-case"
            >
              <Check size={16} aria-hidden="true" />
              {isSaving ? 'Guardando...' : 'Guardar estado'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
