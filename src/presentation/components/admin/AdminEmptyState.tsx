import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

type AdminEmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  minHeightClassName?: string;
};

export function AdminEmptyState({
  icon,
  title,
  description,
  action,
  minHeightClassName = 'min-h-[280px]',
}: AdminEmptyStateProps) {
  return (
    <Card className={`flex ${minHeightClassName} flex-col items-center justify-center gap-[var(--space-3)] border border-[var(--border-default)] text-center shadow-[var(--shadow-card)]`}>
      <div className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--surface-subtle)] text-[var(--text-muted)]">
        {icon}
      </div>
      <div>
        <h2 className="text-[length:var(--text-base)] font-semibold text-[var(--text-primary)]">
          {title}
        </h2>
        <p className="mt-1 max-w-[520px] text-[length:var(--text-sm)] text-[var(--text-muted)]">
          {description}
        </p>
      </div>
      {action}
    </Card>
  );
}
