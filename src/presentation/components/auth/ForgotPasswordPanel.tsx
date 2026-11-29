import { type FormEvent, useState } from 'react';
import { Mail, MailCheck, ArrowLeft, Send } from 'lucide-react';
import { ApiClientError } from '@shared/errors';
import { EMAIL_PATTERN } from '@shared/constants';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { FadeIn } from '../animations/FadeIn';

interface ForgotPasswordPanelProps {
  requestReset: (email: string) => Promise<void>;
  onBack: () => void;
}

function getForgotError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'VALIDATION_ERROR') {
      return 'Ingresa un correo válido antes de continuar.';
    }
    return error.message;
  }
  return 'No pudimos enviar el enlace. Revisa tu conexión e intenta de nuevo.';
}

/**
 * Paso "olvidé mi contraseña" del login local. Reemplaza el formulario de
 * credenciales por la solicitud de correo. Como el backend responde de forma
 * genérica (anti-enumeración), tras enviar mostramos siempre la misma
 * confirmación, sin revelar si el correo está registrado.
 */
export function ForgotPasswordPanel({ requestReset, onBack }: ForgotPasswordPanelProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const normalized = email.trim().toLowerCase();
    if (!normalized || !EMAIL_PATTERN.test(normalized)) {
      setError('Ingresa un correo válido.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await requestReset(normalized);
      setIsSent(true);
    } catch (err) {
      setError(getForgotError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSent) {
    return (
      <div className="space-y-6">
        <FadeIn delay={0.05} y={-12}>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-500)]">
              <MailCheck size={26} />
            </span>
            <div>
              <h2 className="text-xl font-black text-[var(--text-primary)]">Revisa tu correo</h2>
              <p className="mt-1 text-sm text-[var(--text-primary)]/70">
                Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.
                Revisa también la carpeta de spam.
              </p>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <button
            type="button"
            onClick={onBack}
            className="mx-auto flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]/70 transition-colors hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft size={14} /> Volver al inicio de sesión
          </button>
        </FadeIn>
      </div>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <FadeIn delay={0.1} y={-12}>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-500)]">
            <Mail size={26} />
          </span>
          <div>
            <h2 className="text-xl font-black text-[var(--text-primary)]">¿Olvidaste tu contraseña?</h2>
            <p className="mt-1 text-sm text-[var(--text-primary)]/70">
              Ingresa tu correo institucional y te enviaremos un enlace para restablecerla.
            </p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <Input
          label="CORREO INSTITUCIONAL"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="admin@tecsup.edu.pe"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          error={error ?? undefined}
          icon={<Mail size={20} />}
          labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
          className="h-[56px] lg:bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/40 border-[var(--text-primary)]/20 rounded-[var(--radius-md)] focus:border-[var(--text-primary)] transition-all"
        />
      </FadeIn>

      <FadeIn delay={0.3} className="space-y-4">
        <Button
          type="submit"
          disabled={isSubmitting || !email.trim()}
          fullWidth
          className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold tracking-[0.15em] text-sm shadow-[var(--shadow-elevated)] transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <Send size={18} />
          {isSubmitting ? 'ENVIANDO...' : 'ENVIAR ENLACE'}
        </Button>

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
