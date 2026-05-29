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
          'inline-flex items-center justify-center rounded-full font-extrabold uppercase tracking-[0.08em] transition-all',
          {
            'px-2.5 py-0.5 text-[10px]': size === 'sm',
            'px-4 py-1 text-[11px]': size === 'md',
            
            'border shadow-[var(--shadow-xs)]': isFeedback,
            'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-default)]': !isFeedback && variant === 'default',
            'bg-[var(--color-success-bg)] text-[var(--color-success)] border border-[var(--color-success)]/10': !isFeedback && variant === 'success',
            'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border border-[var(--color-warning)]/10': !isFeedback && variant === 'warning',
            'bg-[var(--color-danger-bg)] text-[var(--color-danger)] border border-[var(--color-danger)]/10': !isFeedback && variant === 'danger',
            'bg-[var(--color-info-bg)] text-[var(--color-info)] border border-[var(--color-info)]/10': !isFeedback && variant === 'info',
            'bg-[var(--color-neutral-bg)] text-[var(--color-neutral)] border border-[var(--border-default)]': !isFeedback && variant === 'neutral',
            'bg-[var(--color-brand-100)] text-[var(--color-brand-500)] border border-[var(--color-brand-500)]/10': !isFeedback && variant === 'role',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';
