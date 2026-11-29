import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { MfaSetup } from '@domain';
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription } from '../ui/Modal';
import { Button } from '../ui/Button';
import { RecoveryCodesList } from './RecoveryCodesList';
import { MfaSetupScanStep } from './MfaSetupScanStep';

interface MfaSetupModalProps {
  open: boolean;
  setup: MfaSetup | null;
  recoveryCodes: string[] | null;
  isSaving: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onVerify: (code: string) => void;
  onDone: () => void;
}

/** Asistente de activación MFA: escaneo del QR → verificación → códigos. */
export function MfaSetupModal({
  open,
  setup,
  recoveryCodes,
  isSaving,
  error,
  onOpenChange,
  onVerify,
  onDone,
}: MfaSetupModalProps) {
  const [code, setCode] = useState('');
  const isRecoveryStep = Boolean(recoveryCodes);

  useEffect(() => {
    if (!open) setCode('');
  }, [open]);

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[480px] p-[var(--space-6)]">
        <ModalHeader data-modal-step className="flex-row items-center gap-3 pr-[var(--space-8)] text-left">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-success-bg)] text-[var(--color-success)]">
            <ShieldCheck size={22} />
          </span>
          <div>
            <ModalTitle className="text-[length:var(--text-xl)] font-black uppercase">
              {isRecoveryStep ? 'Guarda tus códigos' : 'Activar verificación en dos pasos'}
            </ModalTitle>
            <ModalDescription className="mt-1 text-[length:var(--text-sm)] text-[var(--text-secondary)]">
              {isRecoveryStep
                ? 'Estos códigos solo se muestran una vez. Guárdalos en un lugar seguro.'
                : 'Escanea el código QR con tu app autenticadora e ingresa el código de 6 dígitos.'}
            </ModalDescription>
          </div>
        </ModalHeader>

        {isRecoveryStep ? (
          <div data-modal-step className="mt-[var(--space-5)] space-y-5">
            <RecoveryCodesList codes={recoveryCodes ?? []} />
            <div className="flex justify-end">
              <Button type="button" variant="navy" size="sm" onClick={onDone} className="h-11 px-6">
                Entendido, terminé
              </Button>
            </div>
          </div>
        ) : (
          <MfaSetupScanStep
            setup={setup}
            code={code}
            isSaving={isSaving}
            error={error}
            onCodeChange={setCode}
            onCancel={() => onOpenChange(false)}
            onVerify={() => onVerify(code)}
          />
        )}
      </ModalContent>
    </Modal>
  );
}
