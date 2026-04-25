import { type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'text';
}

export function Skeleton({ className, variant = 'rectangular', ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-[var(--surface-subtle)]',
        {
          'rounded-[var(--radius-md)]': variant === 'rectangular',
          'rounded-full': variant === 'circular',
          'h-4 w-full rounded-[var(--radius-xs)]': variant === 'text',
        },
        className
      )}
      {...props}
    />
  );
}
