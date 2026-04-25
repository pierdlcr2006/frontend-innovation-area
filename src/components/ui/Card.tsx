import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass';
  hover?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hover = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-[var(--radius-lg)] p-6 transition-all duration-[var(--duration-base)] ease-[var(--ease-smooth)]',
          {
            'bg-[var(--surface-raised)] shadow-[var(--shadow-card)]': variant === 'default',
            'bg-[var(--surface-raised)] shadow-[var(--shadow-elevated)]': variant === 'elevated',
            'bg-white/50 backdrop-blur-md border border-white/20 shadow-[var(--shadow-card)]': variant === 'glass',
            'hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]': hover,
          },
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';
