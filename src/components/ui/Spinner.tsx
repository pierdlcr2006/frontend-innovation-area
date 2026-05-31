/* src/components/ui/Spinner.tsx */
import { cn } from '../../lib/utils';

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Spinner({ size = 'md', className, ...props }: SpinnerProps) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
    xl: 'h-16 w-16 border-4',
  };

  return (
    <div
      role="status"
      aria-label="Cargando..."
      className={cn(
        'animate-spin rounded-full border-[var(--color-brand-500)]/20 border-t-[var(--color-brand-500)]',
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  fullscreen?: boolean;
  message?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Loading({ fullscreen = false, message, size = 'lg', className, ...props }: LoadingProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-[var(--space-4)] p-[var(--space-6)]',
        fullscreen ? 'fixed inset-0 z-[100] h-screen w-screen bg-[var(--surface-page)]/85 backdrop-blur-sm' : 'w-full min-h-[200px]',
        className
      )}
      {...props}
    >
      <Spinner size={size} />
      {message && (
        <p className="text-xs font-[var(--font-display)] font-black uppercase tracking-wider text-[var(--color-brand-500)] animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
}
