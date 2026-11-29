/* src/presentation/pages/auth/ResetPasswordPage.tsx */
import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ApiClientError } from '@shared/errors';
import { Button } from '../../components/ui/Button.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { FadeIn } from '../../components/animations/FadeIn.tsx';
import { TechBackground } from '../../components/animations/TechBackground.tsx';
import { usePasswordRecovery } from '../../hooks/auth/usePasswordRecovery.ts';

// Regla de contraseña: replica la del backend (≥10, con mayúscula, minúscula y dígito).
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,}$/;

function getResetError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if ([400, 401, 404, 410, 422].includes(error.status)) {
      return 'El enlace expiró o no es válido. Solicita uno nuevo.';
    }
    return error.message;
  }
  return 'No pudimos restablecer la contraseña. Revisa tu conexión e intenta de nuevo.';
}

/**
 * Página de restablecimiento de contraseña (destino del enlace del correo).
 * Lee el token de la query, valida la nueva contraseña en cliente y la envía al
 * backend, que además revoca las sesiones activas del usuario.
 */
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const { resetPassword } = usePasswordRecovery();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const errors: { password?: string; confirm?: string } = {};
    if (!PASSWORD_PATTERN.test(password)) {
      errors.password = 'Mínimo 10 caracteres con mayúscula, minúscula y un número.';
    }
    if (confirm !== password) {
      errors.confirm = 'Las contraseñas no coinciden.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      await resetPassword(token, password);
      setIsDone(true);
    } catch (err) {
      setFormError(getResetError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const eyeToggle = (visible: boolean, toggle: () => void) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={visible}
      className="flex size-9 items-center justify-center rounded-full text-[var(--text-primary)]/60 transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
    >
      {visible ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}
    </button>
  );

  return (
    <div className="min-h-screen relative font-display bg-[var(--color-dark-panel-from)] overflow-hidden flex items-center justify-center p-6">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <TechBackground />
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-dark-panel-from)]/40 via-[var(--color-dark-panel-from)]/20 to-[var(--color-dark-panel-from)]/60 backdrop-brightness-75" />
      </div>

      <div className="relative z-10 w-full max-w-[420px] bg-[var(--surface-overlay)] backdrop-blur-3xl border border-[var(--border-subtle)] p-8 rounded-[var(--radius-xl)] shadow-[var(--shadow-modal)]">
        <FadeIn delay={0.1} y={-20}>
          <div className="flex justify-center mb-8">
            <img src="/logo.png" alt="CDI Logo" className="w-full max-w-[220px] object-contain brightness-110" />
          </div>
        </FadeIn>

        {!token ? (
          // Sin token: el enlace es inválido o se abrió la ruta directamente.
          <div className="space-y-6">
            <FadeIn delay={0.05} y={-12}>
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
                  <AlertTriangle size={26} />
                </span>
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)]">Enlace no válido</h2>
                  <p className="mt-1 text-sm text-[var(--text-primary)]/70">
                    El enlace de recuperación no es válido o está incompleto. Solicita uno nuevo desde el inicio de sesión.
                  </p>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.15}>
              <Button
                type="button"
                onClick={() => navigate('/login', { replace: true })}
                fullWidth
                className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold tracking-[0.15em] text-sm shadow-[var(--shadow-elevated)]"
              >
                Solicitar un nuevo enlace
              </Button>
            </FadeIn>
          </div>
        ) : isDone ? (
          // Éxito: el backend revocó las sesiones; el usuario inicia sesión de nuevo.
          <div className="space-y-6">
            <FadeIn delay={0.05} y={-12}>
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)]">
                  <CheckCircle2 size={26} />
                </span>
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)]">Contraseña actualizada</h2>
                  <p className="mt-1 text-sm text-[var(--text-primary)]/70">
                    Ya puedes iniciar sesión con tu nueva contraseña.
                  </p>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.15}>
              <Button
                type="button"
                onClick={() => navigate('/login', { replace: true })}
                fullWidth
                className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold tracking-[0.15em] text-sm shadow-[var(--shadow-elevated)]"
              >
                Iniciar sesión
              </Button>
            </FadeIn>
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <FadeIn delay={0.1} y={-12}>
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-500)]">
                  <ShieldCheck size={26} />
                </span>
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)]">Nueva contraseña</h2>
                  <p className="mt-1 text-sm text-[var(--text-primary)]/70">
                    Crea una contraseña segura para tu cuenta.
                  </p>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <Input
                label="NUEVA CONTRASEÑA"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((c) => ({ ...c, password: undefined }));
                  setFormError(null);
                }}
                error={fieldErrors.password}
                autoComplete="new-password"
                placeholder="••••••••"
                icon={<Lock size={20} />}
                trailing={eyeToggle(showPassword, () => setShowPassword((v) => !v))}
                labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                className="h-[56px] lg:bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/40 border-[var(--text-primary)]/20 rounded-[var(--radius-md)] focus:border-[var(--text-primary)] transition-all"
              />
            </FadeIn>

            <FadeIn delay={0.3}>
              <Input
                label="CONFIRMAR CONTRASEÑA"
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setFieldErrors((c) => ({ ...c, confirm: undefined }));
                  setFormError(null);
                }}
                error={fieldErrors.confirm}
                autoComplete="new-password"
                placeholder="••••••••"
                icon={<Lock size={20} />}
                trailing={eyeToggle(showConfirm, () => setShowConfirm((v) => !v))}
                labelClassName="text-[var(--text-primary)] text-[10px] font-bold tracking-[var(--tracking-label)]"
                className="h-[56px] lg:bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-primary)]/40 border-[var(--text-primary)]/20 rounded-[var(--radius-md)] focus:border-[var(--text-primary)] transition-all"
              />
            </FadeIn>

            {formError && (
              <FadeIn delay={0.05}>
                <div
                  className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-danger)]"
                  role="alert"
                  aria-live="polite"
                >
                  {formError}
                </div>
              </FadeIn>
            )}

            <FadeIn delay={0.4} className="space-y-4">
              <Button
                type="submit"
                disabled={isSubmitting || !password || !confirm}
                fullWidth
                className="h-[56px] rounded-full bg-[var(--text-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--text-inverse)] font-bold tracking-[0.15em] text-sm shadow-[var(--shadow-elevated)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                {isSubmitting ? 'GUARDANDO...' : 'RESTABLECER CONTRASEÑA'}
              </Button>

              <Link
                to="/login"
                className="mx-auto flex w-fit items-center justify-center text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]/70 transition-colors hover:text-[var(--text-primary)]"
              >
                Volver al inicio de sesión
              </Link>
            </FadeIn>
          </form>
        )}
      </div>
    </div>
  );
}
