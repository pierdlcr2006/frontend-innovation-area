import type { MouseEvent, ReactNode } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '@shared/utils';

type AdminRowActionTone = 'default' | 'danger';

export type AdminRowAction = {
  key: string;
  label: string;
  icon: ReactNode;
  tone?: AdminRowActionTone;
  disabled?: boolean;
  tooltip?: string;
  className?: string;
  onClick?: () => void;
};

type AdminRowActionsProps = {
  actions?: AdminRowAction[];
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  align?: 'end' | 'center';
  showLabels?: boolean;
  raised?: boolean;
  className?: string;
};

export function AdminRowActions({
  actions = [],
  onView,
  onEdit,
  onDelete,
  align = 'end',
  showLabels = false,
  raised = false,
  className,
}: AdminRowActionsProps) {
  const handleAction = (event: MouseEvent<HTMLButtonElement>, action: AdminRowAction) => {
    event.stopPropagation();
    if (!action.disabled) action.onClick?.();
  };

  const resolvedActions: AdminRowAction[] = [
    ...(onView ? [{ key: 'view', label: 'Ver', tooltip: 'Ver detalle', icon: <Eye size={15} aria-hidden="true" />, onClick: onView }] : []),
    ...(onEdit ? [{ key: 'edit', label: 'Editar', tooltip: 'Editar registro', icon: <Pencil size={15} aria-hidden="true" />, onClick: onEdit }] : []),
    ...(onDelete ? [{ key: 'delete', label: 'Eliminar', tooltip: 'Eliminar registro', icon: <Trash2 size={15} aria-hidden="true" />, tone: 'danger' as const, onClick: onDelete }] : []),
    ...actions,
  ];

  if (!resolvedActions.length) return null;

  return (
    <div className={cn('flex items-center gap-[var(--space-2)]', align === 'center' ? 'justify-center' : 'justify-end', className)}>
      {resolvedActions.map((action, index) => (
        <span key={action.key} className="group/row-action relative inline-flex">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={action.disabled}
            onClick={(event) => handleAction(event, action)}
            aria-label={action.tooltip ?? action.label}
            className={cn(
              'min-h-[44px] shrink-0 cursor-pointer rounded-full border border-transparent bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] group-hover:bg-[var(--surface-base)] group-hover:border-[var(--border-subtle)] group-hover:shadow-[var(--shadow-card)] hover:bg-[var(--color-brand-100)] group-hover:hover:bg-[var(--color-brand-100)] disabled:cursor-not-allowed',
              showLabels ? 'gap-1.5 px-[var(--space-3)] text-xs font-bold' : 'min-w-[44px] px-[var(--space-3)]',
              raised && 'mentor-raised-action',
              action.className,
              action.tone === 'danger' && 'text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] group-hover:hover:bg-[var(--color-danger-bg)]',
            )}
          >
            {action.icon}
            {showLabels && <span>{action.label}</span>}
          </Button>
          <span
              role="tooltip"
              className={cn(
                'pointer-events-none absolute bottom-[calc(100%-var(--space-1))] z-50 whitespace-nowrap rounded-full bg-[var(--color-brand-500)] px-[var(--space-3)] py-[var(--space-1)] text-[9px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)] opacity-0 shadow-[var(--shadow-card)] transition-opacity duration-150 after:absolute after:bottom-[-2px] after:h-[6px] after:w-[6px] after:rotate-45 after:bg-[var(--color-brand-500)] group-hover/row-action:opacity-100 group-focus-within/row-action:opacity-100',
                index === resolvedActions.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                index === resolvedActions.length - 1 ? 'after:right-[16px]' : 'after:left-1/2 after:-translate-x-1/2',
              )}
            >
            {action.tooltip ?? action.label}
          </span>
        </span>
      ))}
    </div>
  );
}
