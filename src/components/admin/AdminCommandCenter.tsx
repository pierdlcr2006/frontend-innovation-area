import type { ReactNode } from 'react';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

interface AdminCommandCenterProps {
  eyebrow: string;
  title: string;
  description: string;
  statusLabel: string;
  statusValue: string;
  chips: string[];
  action?: ReactNode;
}

export function AdminCommandCenter({
  eyebrow,
  title,
  description,
  statusLabel,
  statusValue,
  chips,
  action,
}: AdminCommandCenterProps) {
  return (
    <Card className="relative overflow-hidden border border-[var(--border-subtle)] p-0">
      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--color-accent-400)]" />
      <div className="grid gap-[var(--space-6)] p-[var(--space-6)] lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:p-[var(--space-8)]">
        <div className="min-w-0">
          <p className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {eyebrow}
          </p>
          <h2 className="mt-[var(--space-3)] text-[var(--text-2xl)] font-black tracking-[var(--tracking-tight)] text-[var(--text-primary)]">
            {title}
          </h2>
          <p className="mt-[var(--space-3)] max-w-[720px] text-[var(--text-base)] leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
          <div className="mt-[var(--space-5)] flex flex-wrap gap-[var(--space-2)]">
            {chips.map((chip) => (
              <Badge key={chip} variant="neutral">
                {chip}
              </Badge>
            ))}
          </div>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)]">
          <p className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {statusLabel}
          </p>
          <p className="mt-[var(--space-2)] text-[var(--text-xl)] font-black text-[var(--text-primary)]">
            {statusValue}
          </p>
          {action && <div className="mt-[var(--space-5)]">{action}</div>}
        </div>
      </div>
    </Card>
  );
}
