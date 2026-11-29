import { useState } from 'react';
import { ShieldCheck, ShieldOff, KeyRound } from 'lucide-react';
import type { MfaSetup } from '@domain';
import { useUserMfa } from '../../hooks/profile/useUserMfa';
import { Card } from '../ui/Card';
import { MfaStatusPanel } from './MfaStatusPanel';
import { MfaSetupModal } from './MfaSetupModal';
import { MfaCodeConfirmModal } from './MfaCodeConfirmModal';

type ActiveModal = 'setup' | 'regenerate' | 'disable' | null;

export function MfaSecurityCard() {
  const mfa = useUserMfa();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  const closeModal = () => {
    setActiveModal(null);
    setSetup(null);
    setRecoveryCodes(null);
    mfa.clearError();
  };

  const handleStartSetup = async () => {
    mfa.clearError();
    setRecoveryCodes(null);
    setActiveModal('setup');
    try {
      setSetup(await mfa.setupMfa());
    } catch {
      setActiveModal(null);
    }
  };

  const handleVerifySetup = async (code: string) => {
    try {
      const { recoveryCodes: codes } = await mfa.verifyMfaSetup(code);
      setRecoveryCodes(codes);
    } catch {
      /* error expuesto por el hook dentro del modal */
    }
  };

  const handleRegenerate = async (code: string) => {
    try {
      const { recoveryCodes: codes } = await mfa.regenerateRecoveryCodes(code);
      setRecoveryCodes(codes);
    } catch {
      /* manejado por el hook */
    }
  };

  const handleDisable = async (code: string) => {
    try {
      await mfa.disableMfa(code);
      closeModal();
    } catch {
      /* manejado por el hook */
    }
  };

  return (
    <Card className="space-y-6 border border-[var(--border-subtle)]">
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
        <ShieldCheck size={20} className="text-[var(--color-brand-500)]" />
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] md:text-base">
          Seguridad
        </h3>
      </div>

      <MfaStatusPanel
        status={mfa.status}
        isLoading={mfa.isLoading}
        onSetup={handleStartSetup}
        onRegenerate={() => setActiveModal('regenerate')}
        onDisable={() => setActiveModal('disable')}
      />

      {!mfa.isLoading && mfa.error && activeModal === null && (
        <p className="text-xs font-semibold text-[var(--color-danger)]">{mfa.error}</p>
      )}

      <MfaSetupModal
        open={activeModal === 'setup'}
        setup={setup}
        recoveryCodes={recoveryCodes}
        isSaving={mfa.isSaving}
        error={mfa.error}
        onOpenChange={(open) => !open && closeModal()}
        onVerify={handleVerifySetup}
        onDone={closeModal}
      />

      <MfaCodeConfirmModal
        open={activeModal === 'regenerate'}
        title="Regenerar códigos de recuperación"
        description="Ingresa un código de tu app autenticadora para generar un nuevo set. Los anteriores quedarán inválidos."
        icon={<KeyRound size={20} />}
        confirmLabel="Regenerar"
        variant="navy"
        isSaving={mfa.isSaving}
        error={mfa.error}
        recoveryCodes={recoveryCodes}
        onOpenChange={(open) => !open && closeModal()}
        onConfirm={handleRegenerate}
        onDone={closeModal}
      />

      <MfaCodeConfirmModal
        open={activeModal === 'disable'}
        title="Desactivar verificación en dos pasos"
        description="Ingresa un código vigente para desactivar MFA. Esto también invalidará tus códigos de recuperación."
        icon={<ShieldOff size={20} />}
        confirmLabel="Desactivar"
        variant="danger"
        isSaving={mfa.isSaving}
        error={mfa.error}
        onOpenChange={(open) => !open && closeModal()}
        onConfirm={handleDisable}
      />
    </Card>
  );
}
