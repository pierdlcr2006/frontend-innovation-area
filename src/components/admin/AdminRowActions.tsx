import type { MouseEvent, ReactNode } from 'react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

type AdminRowActionTone = 'default' | 'danger';

export type AdminRowAction = {
  key: string;
  label: string;
  icon: ReactNode;
  tone?: AdminRowActionTone;
  disabled?: boolean;
  onClick: () => void;
};

type AdminRowActionsProps = {
  actions: AdminRowAction[];
  align?: 'end' | 'center';
  showLabels?: boolean;
  className?: string;
};

export function AdminRowActions({
  actions,
  align = 'end',
  showLabels = false,
  className,
}: AdminRowActionsProps) {
  const handleAction = (event: MouseEvent<HTMLButtonElement>, action: AdminRowAction) => {
    event.stopPropagation();
    action.onClick();
  };

  return (
    <div className={cn('flex items-center gap-[var(--space-2)]', align === 'center' ? 'justify-center' : 'justify-end', className)}>
      {actions.map((action) => (
        <Button
          key={action.key}
          type="button"
          variant="ghost"
          size="sm"
          disabled={action.disabled}
          onClick={(event) => handleAction(event, action)}
          aria-label={action.label}
          className={cn(
            'min-h-[44px] shrink-0 rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]',
            showLabels ? 'gap-1.5 px-[var(--space-3)] text-xs font-bold' : 'min-w-[44px] px-[var(--space-3)]',
            action.tone === 'danger' && 'text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]',
          )}
        >
          {action.icon}
          {showLabels && <span>{action.label}</span>}
        </Button>
      ))}
    </div>
  );
}
