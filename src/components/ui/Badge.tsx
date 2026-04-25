import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'role';
  size?: 'sm' | 'md';
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-bold uppercase tracking-[var(--tracking-label)] rounded-full',
          {
            'px-2 py-0.5 text-[10px]': size === 'sm',
            'px-3 py-1 text-xs': size === 'md',
            
            'bg-[var(--surface-subtle)] text-[var(--text-secondary)]': variant === 'default',
            'bg-[var(--color-success-bg)] text-[var(--color-success)]': variant === 'success',
            'bg-[var(--color-warning-bg)] text-[var(--color-warning)]': variant === 'warning',
            'bg-[var(--color-danger-bg)] text-[var(--color-danger)]': variant === 'danger',
            'bg-[var(--color-info-bg)] text-[var(--color-info)]': variant === 'info',
            'bg-[var(--color-neutral-bg)] text-[var(--color-neutral)]': variant === 'neutral',
            'bg-[var(--badge-role-bg)] text-[var(--badge-role-text)]': variant === 'role',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';
