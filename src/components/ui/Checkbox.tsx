import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, style, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        'size-5 cursor-pointer rounded-[var(--radius-xs)] border-[var(--border-strong)] bg-[var(--surface-base)] accent-[var(--color-brand-500)] transition-all focus:ring-[var(--color-brand-500)] focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-40',
        className
      )}
      style={{ accentColor: 'var(--color-brand-500)', ...style }}
      {...props}
    />
  )
);

Checkbox.displayName = 'Checkbox';
