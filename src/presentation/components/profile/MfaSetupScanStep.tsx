import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '@shared/utils';
import type { MfaSetup } from '@domain';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { Spinner } from '../ui/Spinner';

interface MfaSetupScanStepProps {
  setup: MfaSetup | null;
  code: string;
  isSaving: boolean;
  error: string | null;
  onCodeChange: (code: string) => void;
  onCancel: () => void;
  onVerify: () => void;
}

/** Paso 1 de la activación MFA: QR + clave manual + código de verificación. */
export function MfaSetupScanStep({
  setup,
  code,
  isSaving,
  error,
  onCodeChange,
  onCancel,
  onVerify,
}: MfaSetupScanStepProps) {
  const [secretCopied, setSecretCopied] = useState(false);

  const handleCopySecret = async () => {
    if (!setup) return;
    if (await copyToClipboard(setup.secret)) {
      setSecretCopied(true);
      window.setTimeout(() => setSecretCopied(false), 2000);
    }
  };

  return (
    <div data-modal-step className="mt-[var(--space-5)] space-y-5">
      <div className="flex justify-center">
        {setup ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] p-4">
            <QRCodeSVG value={setup.otpauthUri} size={184} marginSize={0} />
          </div>
        ) : (
          <div className="flex h-[216px] w-[216px] items-center justify-center">
            <Spinner size="lg" />
          </div>
        )}
      </div>

      {setup && (
        <button
          type="button"
          onClick={handleCopySecret}
          className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)] px-4 py-3 text-left transition-colors hover:bg-[var(--surface-base)] cursor-pointer"
        >
          <span className="min-w-0">
            <span className="block text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
              Clave manual
            </span>
            <span className="block break-all font-mono text-sm font-bold text-[var(--text-primary)]">
              {setup.secret}
            </span>
          </span>
          {secretCopied ? (
            <Check size={18} className="shrink-0 text-[var(--color-success)]" />
          ) : (
            <Copy size={18} className="shrink-0 text-[var(--text-muted)]" />
          )}
        </button>
      )}

      <Input
        label="Código de verificación"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="123456"
        value={code}
        onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, ''))}
        error={error ?? undefined}
        className="h-[52px] text-center text-lg font-bold tracking-[0.4em]"
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <CancelButton size="sm" disabled={isSaving} onClick={onCancel} className="h-11 px-5">
          Cancelar
        </CancelButton>
        <Button
          type="button"
          variant="navy"
          size="sm"
          disabled={isSaving || code.length !== 6 || !setup}
          onClick={onVerify}
          className="h-11 px-5"
        >
          {isSaving ? 'Verificando' : 'Activar MFA'}
        </Button>
      </div>
    </div>
  );
}
