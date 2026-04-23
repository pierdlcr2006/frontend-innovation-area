/* src/components/ui/Input.tsx */
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon, error, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="text-[var(--text-xs)] font-semibold text-[var(--text-muted)] uppercase tracking-[var(--tracking-label)] ml-1">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full h-[50px] bg-white border border-[var(--border-default)] rounded-full px-4 outline-none transition-all duration-200",
              "focus:border-[var(--color-accent-400)] focus:ring-2 focus:ring-[var(--color-accent-400)]/10",
              icon && "pl-12",
              error && "border-red-500 focus:border-red-500 focus:ring-red-500/10",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-[11px] text-red-500 ml-4">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
