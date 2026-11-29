import { type FormEvent, useState } from 'react';
import { ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';
import { ApiClientError } from '@shared/errors';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { FadeIn } from '../animations/FadeIn';

interface MfaChallengePanelProps {
  challengeId: string;
  verify: (challengeId: string, code: string) => Promise<unknown>;
  onSuccess: () => void;
  onBack: () => void;
}

function getChallengeError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if ([400, 401, 422].includes(error.status)) {
      return 'El código no es válido o expiró. Intenta nuevamente.';
    }
    return error.message;
  }
  return 'No pudimos verificar el código. Revisa tu conexión e intenta de nuevo.';
}

/**
 * Segundo paso del login local cuando el backend exige MFA. Reemplaza el
 * formulario de credenciales por la entrada del código TOTP o de recuperación.
 */
export function MfaChallengePanel({ challengeId, verify, onSuccess, onBack }: MfaChallengePanelProps) {
  const [code, setCode] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (value: string) => {
    // TOTP: solo 6 dígitos. Recuperación: alfanumérico + guiones (XXXX-XXXX-XXXX).
    const next = useRecovery
      ? value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
      : value.replace(/\D/g, '');
    setCode(next);
    setError(null);
  };

  const toggleRecovery = () => {
    setUseRecovery((v) => !v);
    setCode('');
    setError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting || !code.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await verify(challengeId, code.trim());
      onSuccess();
    } catch (err) {
      setError(getChallengeError(err));
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <FadeIn delay={0.1} y={-12}>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-500)]">
            {useRecovery ? <KeyRound size={26} /> : <ShieldCheck size={26} />}
          </span>
          <div>
            <h2 className="text-xl font-black text-[var(--text-primary)]">Verificación en dos pasos</h2>
            <p className="mt-1 text-sm text-[var(--text-primary)]/70">
              {useRecovery
                ? 'Ingresa uno de tus códigos de recuperación.'
                : 'Ingresa el código de 6 dígitos de tu app autenticadora.'}
            </p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <Input
          label={useRecovery ? 'Código de recuperación' : 'Código de verificación'}
          inputMode={useRecovery ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          maxLength={useRecovery ? 19 : 6}
          placeholder={useRecovery ? 'XXXX-XXXX-XXXX' : '123456'}
          value={code}
          onChange={(e) => handleChange(e.target.value)}
          error={error ?? undefined}
          labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
          className={`h-[56px] text-center text-lg font-bold lg:bg-[var(--surface-base)] text-[var(--text-primary)] border-[var(--text-primary)]/20 rounded-[var(--radius-md)] ${
            useRecovery ? 'tracking-[0.15em]' : 'tracking-[0.4em]'
          }`}
        />
      </FadeIn>

      <FadeIn delay={0.3} className="space-y-4">
        <Button
          type="submit"
          disabled={isSubmitting || (useRecovery ? !code.trim() : code.length !== 6)}
          fullWidth
          className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold tracking-[0.15em] text-sm shadow-[var(--shadow-elevated)] transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {isSubmitting ? 'VERIFICANDO...' : 'VERIFICAR'}
        </Button>

        <button
          type="button"
          onClick={toggleRecovery}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--text-primary)]/15 bg-[var(--surface-subtle)] px-4 py-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--color-brand-100)] cursor-pointer"
        >
          <KeyRound size={16} className="text-[var(--color-brand-500)]" />
          {useRecovery
            ? 'Usar el código de 6 dígitos de la app'
            : '¿No tienes tu app? Usa un código de recuperación'}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mx-auto flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]/70 transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft size={14} /> Volver al inicio de sesión
        </button>
      </FadeIn>
    </form>
  );
}
