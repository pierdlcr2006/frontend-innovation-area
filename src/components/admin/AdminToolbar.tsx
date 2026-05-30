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
import { TourHelpButton } from '../onboarding/TourHelpButton';
import type { OnboardingTourKey } from '../../lib/onboardingTours';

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

type AdminToolbarProps = {
  title?: string;
  titleAction?: ReactNode;
  titleTourId?: string;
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
  extraFilters?: ReactNode;
  className?: string;
  searchTourId?: string;
  filtersTourId?: string;
  actionTourId?: string;
  tourKey?: OnboardingTourKey;
};

export function AdminToolbar({
  title,
  titleAction,
  titleTourId,
  search,
  filters = [],
  action,
  actionLabel,
  onAction,
  actionDisabled = false,
  extraFilters,
  className,
  searchTourId,
  filtersTourId,
  actionTourId,
  tourKey,
}: AdminToolbarProps) {
  const resolvedAction = action ?? (actionLabel && onAction ? (
    <Button
      type="button"
      variant="navy"
      disabled={actionDisabled}
      onClick={onAction}
      className="h-[54px] w-full rounded-full border-2 border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] sm:w-auto md:min-w-[200px]"
    >
      <Plus size={16} aria-hidden="true" />
      {actionLabel}
    </Button>
  ) : null);

  const isManyFilters = filters.length >= 3;

  return (
    <div className={cn('space-y-[var(--space-3)]', className)}>
      <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)]">
        {(title || titleAction) && (
          <div
            data-tour={titleTourId}
            className="mb-[var(--space-3)] flex flex-col gap-[var(--space-3)] border-b border-[var(--border-subtle)] pb-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between"
          >
            {title && (
              <h2 className="text-[length:var(--text-xl)] font-black tracking-[var(--tracking-tight)] text-[var(--text-primary)]">
                {title}
              </h2>
            )}
            {titleAction && <div className="flex items-center gap-[var(--space-2)] sm:hidden">{titleAction}</div>}
          </div>
        )}
        <div className="flex flex-col gap-[var(--space-3)] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-center sm:flex-1">
            <div data-tour={searchTourId} className={cn('w-full', isManyFilters ? 'sm:w-[240px] sm:shrink-0' : 'sm:flex-1')}>
              <Input
                aria-label={search.ariaLabel}
                value={search.value}
                onChange={(event) => search.onChange(event.target.value)}
                placeholder={search.placeholder}
                className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div data-tour={filtersTourId} className={cn(
              'flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-center',
              isManyFilters ? 'sm:flex-1' : 'sm:shrink-0'
            )}>
              {filters.map((filter) => (
                <div key={filter.ariaLabel} className="w-full sm:w-[180px] sm:shrink-0">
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
            </div>
          </div>

          {(resolvedAction || tourKey) && (
            <div className="flex items-center gap-[var(--space-2)] w-full lg:w-auto lg:shrink-0 lg:ml-[var(--space-3)]">
              {resolvedAction && (
                <div data-tour={actionTourId} className="w-full lg:w-auto">
                  {resolvedAction}
                </div>
              )}
              {tourKey && (
                <div className="shrink-0 sm:hidden">
                  <TourHelpButton tourKey={tourKey} label={`Repetir guía de ${title || 'esta sección'}`} />
                </div>
              )}
            </div>
          )}
        </div>

        {extraFilters && (
          <div className="mt-[var(--space-3)] pt-[var(--space-3)] border-t border-[var(--border-subtle)] grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-3">
            {extraFilters}
          </div>
        )}
      </section>
    </div>
  );
}
