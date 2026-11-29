import { Button } from './Button';
import { CancelButton } from './CancelButton';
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
  raised?: boolean;
  variant?: 'danger' | 'navy' | 'primary';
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
  raised = false,
  variant = 'danger',
  onOpenChange,
  onConfirm,
}: ConfirmationModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[460px] p-[var(--space-6)]">
        <ModalHeader data-modal-step className="pr-[var(--space-8)]">
          <ModalTitle className="text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">
            {title}
          </ModalTitle>
          <ModalDescription className="mt-[var(--space-2)] text-[length:var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
            {description}
          </ModalDescription>
        </ModalHeader>

        <div
          data-modal-step
          className="mt-[var(--space-5)] flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:justify-end"
        >
          <CancelButton
            disabled={isConfirming}
            onClick={() => onOpenChange(false)}
            className={`h-10 px-[var(--space-5)] ${raised ? 'mentor-raised-action mentor-raised-action--wine' : ''}`}
            size="sm"
          >
            {cancelLabel}
          </CancelButton>
          <Button
            type="button"
            variant={variant}
            size="sm"
            disabled={isConfirming}
            onClick={() => void onConfirm()}
            className={`h-10 px-[var(--space-5)] ${raised ? 'mentor-raised-action' : ''}`}
          >
            {isConfirming ? 'Procesando' : confirmLabel}
          </Button>
        </div>
      </ModalContent>
    </Modal>
  );
}
