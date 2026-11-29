import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@shared/utils';

export type SegmentedTabOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
  count?: number;
};

interface SegmentedTabsProps<T extends string> {
  value: T;
  options: SegmentedTabOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  appearance?: 'segmented' | 'underline';
  panelId?: string;
}

// Control segmentado accesible (role=tablist, flechas para moverse entre opciones).
export function SegmentedTabs<T extends string>({ value, options, onChange, ariaLabel, className, appearance = 'segmented', panelId }: SegmentedTabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
    refs.current[next]?.focus();
    onChange(options[next].value);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('inline-flex max-w-full gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ', appearance === 'underline' ? 'w-full rounded-none border-b border-[var(--border-default)]' : 'rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] p-1', className)}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => { refs.current[index] = el; }}
            type="button"
            role="tab"
            id={panelId && `${panelId}-${option.value}`}
            aria-controls={panelId}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] px-[var(--space-3)] text-[length:var(--text-sm)] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-500)]',
              appearance === 'underline' && 'min-h-11 rounded-none border-b-[3px] border-transparent px-2 sm:px-5 focus-visible:ring-inset',
              appearance === 'underline'
                ? selected ? 'border-[var(--color-brand-500)] text-[var(--color-brand-700)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                : selected
                ? 'bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            {option.icon}
            {option.label}
            {typeof option.count === 'number' && option.count > 0 && (
              <span className="rounded-full bg-[var(--color-brand-500)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none text-[var(--text-inverse)]">
                {option.count > 99 ? '99+' : option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
