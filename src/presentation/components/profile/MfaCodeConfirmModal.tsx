import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { RecoveryCodesList } from './RecoveryCodesList';

interface MfaCodeConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  icon: ReactNode;
  confirmLabel: string;
  variant?: 'navy' | 'danger';
  isSaving: boolean;
  error: string | null;
  /** Si se entregan códigos nuevos, el modal cambia a mostrarlos (regeneración). */
  recoveryCodes?: string[] | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (code: string) => void;
  onDone?: () => void;
}

/**
 * Modal que exige un código TOTP vigente para una acción sensible (regenerar
 * códigos o desactivar MFA). Reutiliza la lista de códigos cuando aplica.
 */
export function MfaCodeConfirmModal({
  open,
  title,
  description,
  icon,
  confirmLabel,
  variant = 'navy',
  isSaving,
  error,
  recoveryCodes,
  onOpenChange,
  onConfirm,
  onDone,
}: MfaCodeConfirmModalProps) {
  const [code, setCode] = useState('');
  const showCodes = Boolean(recoveryCodes);

  useEffect(() => {
    if (!open) setCode('');
  }, [open]);

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[440px] p-[var(--space-6)]">
        <ModalHeader data-modal-step className="flex-row items-center gap-3 pr-[var(--space-8)] text-left">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-subtle)] text-[var(--text-primary)]">
            {icon}
          </span>
          <div>
            <ModalTitle className="text-[length:var(--text-lg)] font-black uppercase">
              {showCodes ? 'Nuevos códigos de recuperación' : title}
            </ModalTitle>
            <ModalDescription className="mt-1 text-[length:var(--text-sm)] text-[var(--text-secondary)]">
              {showCodes ? 'Guárdalos en un lugar seguro. Los anteriores ya no son válidos.' : description}
            </ModalDescription>
          </div>
        </ModalHeader>

        {showCodes ? (
          <div data-modal-step className="mt-[var(--space-5)] space-y-5">
            <RecoveryCodesList codes={recoveryCodes ?? []} />
            <div className="flex justify-end">
              <Button type="button" variant="navy" size="sm" onClick={onDone} className="h-11 px-6">
                Entendido, terminé
              </Button>
            </div>
          </div>
        ) : (
          <div data-modal-step className="mt-[var(--space-5)] space-y-5">
            <Input
              label="Código de verificación"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              error={error ?? undefined}
              className="h-[52px] text-center text-lg font-bold tracking-[0.4em]"
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <CancelButton size="sm" disabled={isSaving} onClick={() => onOpenChange(false)} className="h-11 px-5">
                Cancelar
              </CancelButton>
              <Button
                type="button"
                variant={variant}
                size="sm"
                disabled={isSaving || code.length !== 6}
                onClick={() => onConfirm(code)}
                className="h-11 px-5"
              >
                {isSaving ? 'Procesando' : confirmLabel}
              </Button>
            </div>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
