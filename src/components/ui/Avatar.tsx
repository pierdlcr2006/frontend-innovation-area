import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  fallback: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, fallback, size = 'md', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative flex shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)] border-2 border-white',
          {
            'h-[var(--avatar-size-xs)] w-[var(--avatar-size-xs)]': size === 'xs',
            'h-[var(--avatar-size-sm)] w-[var(--avatar-size-sm)]': size === 'sm',
            'h-[var(--avatar-size-md)] w-[var(--avatar-size-md)]': size === 'md',
            'h-[var(--avatar-size-lg)] w-[var(--avatar-size-lg)]': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={fallback}
            className="aspect-square h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-bold text-[var(--text-secondary)] text-sm uppercase">
            {fallback}
          </span>
        )}
      </div>
    );
  }
);
Avatar.displayName = 'Avatar';
