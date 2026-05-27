import type { CSSProperties, ReactNode } from 'react';
import { Card } from './Card';
import { cn } from '../../lib/utils';

export type AdminDataTableColumn<T> = {
  key: string;
  header: ReactNode;
  render: (item: T, index: number) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
};

type AdminDataTableProps<T> = {
  items: T[];
  columns: AdminDataTableColumn<T>[];
  getRowKey: (item: T, index: number) => string;
  gridTemplateColumns: string;
  footer?: ReactNode;
  cardClassName?: string;
  rowClassName?: string | ((item: T, index: number) => string);
};

export function AdminDataTable<T>({
  items,
  columns,
  getRowKey,
  gridTemplateColumns,
  footer,
  cardClassName,
  rowClassName,
}: AdminDataTableProps<T>) {
  const gridStyle: CSSProperties = { gridTemplateColumns };

  return (
    <Card className={cn('overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-card)]', cardClassName)}>
      <div
        className="grid items-center gap-[var(--space-5)] bg-[var(--color-brand-500)] px-[var(--space-6)] py-[var(--space-4)] text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)]"
        style={gridStyle}
      >
        {columns.map((column) => (
          <div key={column.key} className={cn('text-[var(--text-inverse)]', column.headerClassName)}>
            {column.header}
          </div>
        ))}
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {items.map((item, index) => (
          <div
            key={getRowKey(item, index)}
            className={cn(
              'group grid items-center gap-[var(--space-5)] px-[var(--space-6)] py-[var(--space-5)] transition-colors duration-[var(--duration-base)] hover:bg-[var(--surface-subtle)]',
              typeof rowClassName === 'function' ? rowClassName(item, index) : rowClassName,
            )}
            style={gridStyle}
          >
            {columns.map((column) => (
              <div key={column.key} className={column.cellClassName}>
                {column.render(item, index)}
              </div>
            ))}
          </div>
        ))}
      </div>

      {footer}
    </Card>
  );
}
