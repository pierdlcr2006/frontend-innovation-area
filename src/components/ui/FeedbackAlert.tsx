import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

type FeedbackAlertProps = {
  type: 'success' | 'error' | 'warning';
  message: string;
  onDismiss?: () => void;
  className?: string;
  dismissible?: boolean;
};

export function FeedbackAlert({ 
  type, 
  message, 
  onDismiss, 
  className,
  dismissible = true,
}: FeedbackAlertProps) {
  // Use a version counter so the alert always reappears when a new message/type
  // arrives — even if the previous message text was identical and isVisible was false.
  const versionRef = useRef(0);
  const prevKeyRef = useRef(`${type}::${message}`);
  const currentKey = `${type}::${message}`;
  if (prevKeyRef.current !== currentKey) {
    versionRef.current += 1;
    prevKeyRef.current = currentKey;
  }

  const [visibleVersion, setVisibleVersion] = useState(versionRef.current);

  useEffect(() => {
    // Whenever message or type changes, re-show the alert by syncing the version.
    setVisibleVersion(versionRef.current);
  }, [message, type]);

  const isVisible = visibleVersion === versionRef.current;

  const variants = {
    success: {
      background: 'color-mix(in srgb, var(--color-success) 30%, var(--color-brand-500))',
      borderColor: 'color-mix(in srgb, var(--color-success) 58%, var(--color-brand-500))',
      icon: <CheckCircle2 size={16} aria-hidden="true" className="shrink-0 text-[var(--color-success)]" />,
    },
    error: {
      background: 'var(--btn-danger-bg)',
      borderColor: 'var(--btn-danger-hover)',
      icon: <AlertCircle size={16} aria-hidden="true" className="shrink-0 text-[var(--btn-danger-text)]" />,
    },
    warning: {
      background: 'color-mix(in srgb, var(--color-warning) 30%, var(--color-brand-500))',
      borderColor: 'color-mix(in srgb, var(--color-warning) 58%, var(--color-brand-500))',
      icon: <AlertTriangle size={16} aria-hidden="true" className="shrink-0 text-[var(--color-warning)]" />,
    },
  } satisfies Record<FeedbackAlertProps['type'], { background: string; borderColor: string; icon: ReactNode }>;

  const alertStyle = {
    background: variants[type].background,
    borderColor: variants[type].borderColor,
  } satisfies CSSProperties;

  if (!isVisible) return null;

  return (
    <div
      role="alert"
      style={alertStyle}
      className={cn(
        'fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex min-h-10 w-fit max-w-[min(720px,100%)] items-center justify-between gap-[var(--space-3)] rounded-full border px-[var(--space-3)] py-[var(--space-2)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] backdrop-blur-sm transition-all duration-300',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-[var(--space-2)]">
        {variants[type].icon}
        <p className="min-w-0 truncate font-[var(--font-display)] text-[length:var(--text-xs)] font-bold">
          {message}
        </p>
      </div>

      {dismissible && (
        <button
          type="button"
          aria-label="Cerrar alerta"
          onClick={() => {
            // Dismiss by pushing visible version behind current so it hides
            setVisibleVersion((v) => v - 1);
            onDismiss?.();
          }}
          className="grid min-h-7 min-w-7 place-items-center rounded-full text-[var(--text-inverse)] transition-colors hover:bg-[var(--surface-base)]/15"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
