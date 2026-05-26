import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from './Modal';

type ConfirmationModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isConfirming?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
};

export function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  isConfirming = false,
  onOpenChange,
  onConfirm,
}: ConfirmationModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[460px] p-[var(--space-6)]">
        <ModalHeader data-modal-step className="pr-[var(--space-8)]">
          <div className="mb-[var(--space-3)] flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
            <AlertTriangle size={22} aria-hidden="true" />
          </div>
          <ModalTitle className="text-[length:var(--text-xl)] font-black">
            {title}
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] leading-relaxed">
            {description}
          </ModalDescription>
        </ModalHeader>

        <div
          data-modal-step
          className="flex flex-col-reverse gap-[var(--space-3)] pt-[var(--space-2)] sm:flex-row sm:justify-end"
        >
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={isConfirming}
            onClick={() => onOpenChange(false)}
            className="h-10 px-[var(--space-5)]"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={isConfirming}
            onClick={() => void onConfirm()}
            className="h-10 px-[var(--space-5)]"
          >
            {isConfirming ? 'Procesando' : confirmLabel}
          </Button>
        </div>
      </ModalContent>
    </Modal>
  );
}
