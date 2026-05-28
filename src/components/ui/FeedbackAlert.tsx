import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

type FeedbackAlertProps = {
  type: 'success' | 'error';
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
  const isSuccess = type === 'success';

  if (!isVisible) return null;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-lg)] border p-[var(--space-4)] shadow-[var(--shadow-card)] transition-all duration-300',
        isSuccess
          ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]'
          : 'border-[var(--btn-danger-hover)] bg-[var(--btn-danger-bg)] text-[var(--btn-danger-text)]',
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-3)]">
        {isSuccess ? (
          <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 text-[var(--color-accent-400)]" />
        ) : (
          <AlertCircle size={18} aria-hidden="true" className="shrink-0 text-[var(--btn-danger-text)]" />
        )}
        <p className="font-[var(--font-display)] text-[length:var(--text-sm)] font-bold tracking-wide">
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
          className="grid min-h-9 min-w-9 place-items-center rounded-full text-inherit transition-colors hover:bg-white/10"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
