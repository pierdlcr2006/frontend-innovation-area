/* src/components/ui/Button.tsx */
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'navy' | 'outlined' | 'ghost';
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', fullWidth = false, ...props }, ref) => {
    const variants = {
      primary: 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:brightness-110 active:scale-95',
      navy: 'bg-[var(--btn-navy-bg)] text-[var(--btn-navy-text)] hover:brightness-110 active:scale-95',
      outlined: 'border border-[var(--btn-outlined-border)] bg-transparent text-[var(--btn-outlined-text)] hover:bg-[var(--surface-subtle)]',
      ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'flex items-center justify-center rounded-full font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
          'px-6 h-[50px] text-sm uppercase tracking-wider',
          variants[variant],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export { Button };
