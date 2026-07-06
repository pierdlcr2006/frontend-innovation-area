/* src/components/ui/Input.tsx */
import { forwardRef } from 'react';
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

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon, trailing, error, labelClassName, iconClassName, ...props }, ref) => {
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
            className={cn(
              "w-full h-[50px] bg-[var(--surface-base)] border border-transparent rounded-full px-4 outline-none transition-all duration-200",
              "shadow-[0_4px_16px_rgba(2,11,26,0.15),_0_2px_6px_rgba(2,11,26,0.08)] hover:shadow-[0_8px_24px_rgba(2,11,26,0.22),_0_4px_8px_rgba(2,11,26,0.10)] hover:border-[var(--border-default)]",
              "focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/20 focus:shadow-[0_8px_32px_rgba(2,11,26,0.25)] text-[var(--text-primary)]",
              "placeholder:text-[var(--text-muted)]",
              icon && "pl-12",
              trailing && "pr-12",
              error && "border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger-bg)]",
              className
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
