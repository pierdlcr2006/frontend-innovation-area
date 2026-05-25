import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

interface AdminMetricCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: ReactNode;
}

export function AdminMetricCard({ label, value, detail, icon }: AdminMetricCardProps) {
  return (
    <Card className="relative flex items-start justify-between gap-[var(--space-4)] overflow-hidden border border-[var(--border-subtle)]">
      <span className="absolute inset-x-0 top-0 h-1 bg-[var(--color-accent-400)] opacity-70" />
      <div className="min-w-0">
        <p className="text-[var(--text-sm)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
          {label}
        </p>
        <p className="mt-[var(--space-3)] text-[var(--text-3xl)] font-black tracking-[var(--tracking-tight)] text-[var(--text-primary)]">
          {value}
        </p>
        <p className="mt-[var(--space-2)] text-[var(--text-sm)] text-[var(--text-secondary)]">
          {detail}
        </p>
      </div>
      <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)]">
        {icon}
      </div>
    </Card>
  );
}
