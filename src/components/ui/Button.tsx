/* src/components/ui/Button.tsx */
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'navy' | 'outlined' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, ...props }, ref) => {
    const variants = {
      primary: 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:brightness-110 active:scale-95 shadow-lg shadow-blue-500/10',
      navy: 'bg-[var(--btn-navy-bg)] text-[var(--btn-navy-text)] hover:brightness-110 active:scale-95',
      outlined: 'border border-[var(--btn-outlined-border)] bg-transparent text-[var(--btn-outlined-text)] hover:bg-[var(--surface-subtle)]',
      ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]',
      danger: 'bg-red-500 text-white hover:bg-red-600 active:scale-95',
    };

    const sizes = {
      sm: 'px-4 h-[38px] text-[11px]',
      md: 'px-6 h-[50px] text-sm',
      lg: 'px-10 h-[64px] text-base',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'flex items-center justify-center rounded-full font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider',
          variants[variant],
          sizes[size],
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
