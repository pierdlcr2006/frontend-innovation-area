import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface AdminFeatureCardProps {
  label: string;
  title: string;
  description: string;
  icon: ReactNode;
  actionLabel: string;
  onAction: () => void;
}

export function AdminFeatureCard({ label, title, description, icon, actionLabel, onAction }: AdminFeatureCardProps) {
  return (
    <Card className="group border border-[var(--border-subtle)]">
      <div className="flex items-start justify-between gap-[var(--space-4)]">
        <div className="rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] p-[var(--space-4)] text-[var(--text-primary)]">
          {icon}
        </div>
        <span className="text-[var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
          {label}
        </span>
      </div>
      <h2 className="mt-[var(--space-5)] text-[var(--text-xl)] font-black text-[var(--text-primary)]">
        {title}
      </h2>
      <p className="mt-[var(--space-3)] text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>
      <Button type="button" variant="ghost" className="mt-[var(--space-5)] px-0" onClick={onAction}>
        {actionLabel}
        <ArrowUpRight size={16} aria-hidden="true" />
      </Button>
    </Card>
  );
}
