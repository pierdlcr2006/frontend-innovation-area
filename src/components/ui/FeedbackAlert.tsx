import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

type FeedbackAlertProps = {
  type: 'success' | 'error';
  message: string;
  onDismiss?: () => void;
  className?: string;
};

export function FeedbackAlert({ type, message, onDismiss, className }: FeedbackAlertProps) {
  const isSuccess = type === 'success';

  return (
    <div
      role="alert"
      className={cn(
        'flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-lg)] border p-[var(--space-4)] shadow-[var(--shadow-card)]',
        isSuccess
          ? 'border-[var(--color-success)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
          : 'border-[var(--color-danger)] bg-[var(--color-danger-bg)] text-[var(--color-danger)]',
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-3)]">
        {isSuccess ? (
          <CheckCircle2 size={18} aria-hidden="true" className="shrink-0" />
        ) : (
          <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
        )}
        <p className="text-[length:var(--text-sm)] font-semibold">{message}</p>
      </div>

      {onDismiss && (
        <button
          type="button"
          aria-label="Cerrar alerta"
          onClick={onDismiss}
          className="grid min-h-9 min-w-9 place-items-center rounded-full text-inherit transition-colors hover:bg-[var(--surface-base)]"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
