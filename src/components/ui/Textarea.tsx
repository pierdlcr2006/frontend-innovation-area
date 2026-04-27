import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  labelClassName?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, labelClassName, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className={cn(
            "text-[var(--text-xs)] font-black text-[var(--text-primary)] uppercase tracking-[var(--tracking-label)] ml-1",
            labelClassName
          )}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            "flex min-h-[120px] w-full rounded-[24px] border border-[var(--text-primary)] bg-white px-5 py-4 text-sm outline-none transition-all duration-200 resize-none",
            "focus:border-[var(--text-primary)] focus:ring-2 focus:ring-[var(--text-primary)]/10 text-[var(--text-primary)]",
            "placeholder:text-[var(--text-primary)]",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/10",
            className
          )}
          {...props}
        />
        {error && <p className="text-[11px] text-red-500 ml-4">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
