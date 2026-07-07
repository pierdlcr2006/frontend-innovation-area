import { forwardRef } from 'react';
import { cn } from '@shared/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  labelClassName?: string;
}

function cleanTextareaClassName(className?: string): string {
  if (!className) return '';
  return className
    .split(' ')
    .map((c) => c.trim())
    .filter((c) => {
      if (!c) return false;
      if (c === 'border' || (c.startsWith('border-') && c !== 'border-none')) return false;
      if (c === 'shadow' || c.startsWith('shadow-')) return false;
      if (c.startsWith('focus:ring') || c.startsWith('focus-visible:ring') || c.startsWith('ring-') || c === 'ring') return false;
      if (c.startsWith('focus:border') || c.startsWith('focus-visible:border')) return false;
      return true;
    })
    .join(' ');
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, labelClassName, ...props }, ref) => {
    const cleaned = cleanTextareaClassName(className);
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className={cn(
            "text-xs font-black text-[var(--text-primary)] uppercase tracking-[var(--tracking-label)] ml-1",
            labelClassName
          )}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            "flex min-h-[120px] w-full rounded-[24px] border-none bg-[var(--surface-base)] px-5 py-4 text-sm outline-none focus-visible:outline-none transition-all duration-200 resize-none",
            "shadow-[0_4px_16px_rgba(2,11,26,0.15),_0_2px_6px_rgba(2,11,26,0.08)] hover:shadow-[0_8px_24px_rgba(2,11,26,0.22),_0_4px_8px_rgba(2,11,26,0.10)]",
            "focus:ring-0 focus-visible:ring-0 focus:shadow-[0_8px_32px_rgba(2,11,26,0.25)] text-[var(--text-primary)]",
            "placeholder:text-[var(--text-muted)]",
            error && "focus:ring-[var(--color-danger)] shadow-[0_4px_16px_rgba(239,68,68,0.2),_0_2px_6px_rgba(239,68,68,0.1)]",
            cleaned
          )}
          {...props}
        />
        {error && <p className="text-[11px] text-[var(--color-danger)] ml-4">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
