/* src/components/ui/Input.tsx */
import { forwardRef, useId } from 'react';
import { cn } from '@shared/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  /** Adorno a la derecha del input (ej. botón mostrar/ocultar contraseña). */
  trailing?: React.ReactNode;
  error?: string;
  labelClassName?: string;
  iconClassName?: string;
}

function cleanInputClassName(className?: string): string {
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

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon, trailing, error, labelClassName, iconClassName, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? (label ? generatedId : undefined);
    const cleaned = cleanInputClassName(className);
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className={cn(
            "text-xs font-black text-[var(--text-primary)] uppercase tracking-[var(--tracking-label)] ml-1",
            labelClassName
          )}>
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-primary)]",
              iconClassName
            )}>
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-[50px] bg-[var(--surface-base)] border-none rounded-full px-4 outline-none focus-visible:outline-none transition-all duration-200",
              "shadow-[0_4px_16px_rgba(2,11,26,0.15),_0_2px_6px_rgba(2,11,26,0.08)] hover:shadow-[0_8px_24px_rgba(2,11,26,0.22),_0_4px_8px_rgba(2,11,26,0.10)]",
              "focus:ring-0 focus-visible:ring-0 focus:shadow-[0_8px_32px_rgba(2,11,26,0.25)] text-[var(--text-primary)]",
              "placeholder:text-[var(--text-muted)]",
              icon && "pl-12",
              trailing && "pr-12",
              error && "focus:ring-[var(--color-danger)] shadow-[0_4px_16px_rgba(239,68,68,0.2),_0_2px_6px_rgba(239,68,68,0.1)]",
              cleaned
            )}
            {...props}
          />
          {trailing && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {trailing}
            </div>
          )}
        </div>
        {error && <p className="text-[11px] text-[var(--color-danger)] ml-4">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
