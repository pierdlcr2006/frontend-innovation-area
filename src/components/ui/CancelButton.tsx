/* src/components/ui/CancelButton.tsx */
import { forwardRef } from 'react';
import { Button, type ButtonProps } from './Button';
import { cn } from '../../lib/utils';

export interface CancelButtonProps extends Omit<ButtonProps, 'variant'> {}

export const CancelButton = forwardRef<HTMLButtonElement, CancelButtonProps>(
  ({ className, children = 'Cancelar', ...props }, ref) => {
    return (
      <Button
        ref={ref}
        type="button"
        variant="danger"
        className={cn(
          'bg-[var(--color-danger)] text-[var(--text-inverse)] hover:bg-[var(--btn-danger-hover)] active:scale-95 border-none shadow-md',
          className
        )}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

CancelButton.displayName = 'CancelButton';
