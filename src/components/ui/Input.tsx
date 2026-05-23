/* src/components/ui/Input.tsx */
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
  labelClassName?: string;
  iconClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon, error, labelClassName, iconClassName, ...props }, ref) => {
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
              "w-full h-[50px] bg-white border border-[var(--text-primary)] rounded-full px-4 outline-none transition-all duration-200",
              "focus:border-[var(--text-primary)] focus:ring-2 focus:ring-[var(--text-primary)]/10 text-[var(--text-primary)]",
              "placeholder:text-[var(--text-primary)]",
              icon && "pl-12",
              error && "border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger-bg)]",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-[11px] text-[var(--color-danger)] ml-4">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
