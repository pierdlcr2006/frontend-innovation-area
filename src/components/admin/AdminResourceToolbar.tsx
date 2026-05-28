import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { cn } from '../../lib/utils';

export type AdminToolbarFilterOption = {
  value: string;
  label: string;
};

export type AdminToolbarFilter = {
  ariaLabel: string;
  value: string;
  placeholder: string;
  options: AdminToolbarFilterOption[];
  onChange: (value: string) => void;
};

type AdminResourceToolbarProps = {
  search: {
    ariaLabel: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
  };
  filters?: AdminToolbarFilter[];
  action?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  className?: string;
};

export function AdminResourceToolbar({
  search,
  filters = [],
  action,
  actionLabel,
  onAction,
  actionDisabled = false,
  className,
}: AdminResourceToolbarProps) {
  const resolvedAction = action ?? (actionLabel && onAction ? (
    <Button
      type="button"
      variant="navy"
      disabled={actionDisabled}
      onClick={onAction}
      className="h-[54px] min-w-full rounded-full border-2 border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[220px]"
    >
      <Plus size={16} aria-hidden="true" />
      {actionLabel}
    </Button>
  ) : null);

  return (
    <section className={cn('rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)]', className)}>
      <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2 xl:flex xl:items-stretch">
        <div className="xl:min-w-[280px] xl:flex-1">
          <Input
            aria-label={search.ariaLabel}
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            placeholder={search.placeholder}
            className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {filters.map((filter) => (
          <div key={filter.ariaLabel} className="xl:w-[220px]">
            <Select value={filter.value} onValueChange={filter.onChange}>
              <SelectTrigger
                aria-label={filter.ariaLabel}
                className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
              >
                <SelectValue placeholder={filter.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {filter.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        {resolvedAction && (
          <div className="flex md:col-span-2 md:justify-end xl:col-span-1 xl:w-auto xl:shrink-0">
            {resolvedAction}
          </div>
        )}
      </div>
    </section>
  );
}
