import { type CSSProperties, type HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'role';
  size?: 'sm' | 'md';
  appearance?: 'soft' | 'feedback';
}

const feedbackStyles = {
  default: {
    background: 'var(--color-brand-500)',
    borderColor: 'var(--color-brand-500)',
    color: 'var(--text-inverse)',
  },
  success: {
    background: 'var(--color-success)',
    borderColor: 'var(--color-success)',
    color: 'var(--text-inverse)',
  },
  warning: {
    background: 'var(--color-warning)',
    borderColor: 'var(--color-warning)',
    color: 'var(--text-inverse)',
  },
  danger: {
    background: 'var(--btn-danger-bg)',
    borderColor: 'var(--btn-danger-bg)',
    color: 'var(--btn-danger-text)',
  },
  info: {
    background: 'var(--color-info)',
    borderColor: 'var(--color-info)',
    color: 'var(--text-inverse)',
  },
  neutral: {
    background: 'var(--color-brand-500)',
    borderColor: 'var(--color-brand-500)',
    color: 'var(--text-inverse)',
  },
  role: {
    background: 'var(--color-brand-500)',
    borderColor: 'var(--color-brand-500)',
    color: 'var(--text-inverse)',
  },
} satisfies Record<NonNullable<BadgeProps['variant']>, CSSProperties>;

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ appearance = 'soft', className, style, variant = 'default', size = 'md', ...props }, ref) => {
    const isFeedback = appearance === 'feedback';

    return (
      <span
        ref={ref}
        style={isFeedback ? { ...feedbackStyles[variant], ...style } : style}
        className={cn(
          'inline-flex items-center justify-center rounded-full font-bold uppercase tracking-[var(--tracking-label)]',
          {
            'px-2 py-0.5 text-[10px]': size === 'sm',
            'px-3 py-1 text-xs': size === 'md',
            
            'border shadow-[var(--shadow-xs)]': isFeedback,
            'bg-[var(--surface-subtle)] text-[var(--text-secondary)]': !isFeedback && variant === 'default',
            'bg-[var(--color-success-bg)] text-[var(--color-success)]': !isFeedback && variant === 'success',
            'bg-[var(--color-warning-bg)] text-[var(--color-warning)]': !isFeedback && variant === 'warning',
            'bg-[var(--color-danger-bg)] text-[var(--color-danger)]': !isFeedback && variant === 'danger',
            'bg-[var(--color-info-bg)] text-[var(--color-info)]': !isFeedback && variant === 'info',
            'bg-[var(--color-neutral-bg)] text-[var(--color-neutral)]': !isFeedback && variant === 'neutral',
            'bg-[var(--badge-role-bg)] text-[var(--badge-role-text)]': !isFeedback && variant === 'role',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';
