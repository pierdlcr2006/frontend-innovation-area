import type { CSSProperties, ReactNode } from 'react';
import { Card } from './Card';
import { Skeleton } from './Skeleton';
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
  isCompact?: boolean;
  compactClassName?: string;
  compactGridClassName?: string;
  renderCompactItem?: (item: T, index: number) => ReactNode;
  isLoading?: boolean;
  loadingRows?: number;
  loadingRowClassName?: string;
  emptyState?: ReactNode;
};

export function AdminDataTable<T>({
  items,
  columns,
  getRowKey,
  gridTemplateColumns,
  footer,
  cardClassName,
  rowClassName,
  isCompact = false,
  compactClassName,
  compactGridClassName,
  renderCompactItem,
  isLoading = false,
  loadingRows = 5,
  loadingRowClassName,
  emptyState,
}: AdminDataTableProps<T>) {
  const gridStyle: CSSProperties = { gridTemplateColumns };
  const showEmptyState = !isLoading && items.length === 0 && emptyState;

  if (isCompact && renderCompactItem) {
    return (
      <div className={cn('flex flex-col gap-[var(--space-4)]', compactClassName)}>
        {isLoading && (
          <div className="space-y-[var(--space-3)]">
            {Array.from({ length: loadingRows }, (_, index) => (
              <Skeleton
                key={index}
                className={cn('h-[86px] rounded-[var(--radius-lg)]', loadingRowClassName)}
              />
            ))}
          </div>
        )}

        {showEmptyState && emptyState}

        {!isLoading && !showEmptyState && (
          <div className={cn('grid grid-cols-1 gap-[var(--space-4)]', compactGridClassName)}>
            {items.map((item, index) => (
              <div key={getRowKey(item, index)}>
                {renderCompactItem(item, index)}
              </div>
            ))}
          </div>
        )}

        {!isLoading && !showEmptyState && footer}
      </div>
    );
  }

  return (
    <Card className={cn('overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-card)]', cardClassName)}>
      <div
        className="grid items-center gap-[var(--space-5)] rounded-t-[var(--radius-xl)] bg-[var(--color-brand-500)] px-[var(--space-6)] py-[var(--space-4)] text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)]"
        style={gridStyle}
      >
        {columns.map((column) => (
          <div key={column.key} className={cn('text-[var(--text-inverse)]', column.headerClassName)}>
            {column.header}
          </div>
        ))}
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {isLoading && (
          <div className="space-y-[var(--space-3)] px-[var(--space-6)] py-[var(--space-5)]">
            {Array.from({ length: loadingRows }, (_, index) => (
              <Skeleton
                key={index}
                className={cn('h-[82px] rounded-[var(--radius-lg)]', loadingRowClassName)}
              />
            ))}
          </div>
        )}

        {showEmptyState && (
          <div className="px-[var(--space-6)] py-[var(--space-6)]">
            {emptyState}
          </div>
        )}

        {!isLoading && items.map((item, index) => (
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

      {!isLoading && !showEmptyState && footer}
    </Card>
  );
}
