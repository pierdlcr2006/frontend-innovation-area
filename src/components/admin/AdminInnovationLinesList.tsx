import { Layers3 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import type { InnovationLine } from '../../features/admin/types';

type AdminInnovationLinesListProps = {
  lines: InnovationLine[];
  isLoading: boolean;
};

export function AdminInnovationLinesList({ lines, isLoading }: AdminInnovationLinesListProps) {
  if (isLoading) {
    return (
      <Card className="grid gap-[var(--space-3)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)]">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-[82px] rounded-[var(--radius-lg)]" />
        ))}
      </Card>
    );
  }

  if (!lines.length) {
    return (
      <Card className="flex min-h-[280px] flex-col items-center justify-center gap-[var(--space-3)] border border-[var(--border-default)] text-center shadow-[var(--shadow-card)]">
        <div className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--surface-subtle)] text-[var(--text-muted)]">
          <Layers3 size={30} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-[length:var(--text-base)] font-semibold text-[var(--text-primary)]">
            Aún no hay líneas registradas
          </h2>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Crea la primera línea para clasificar los proyectos institucionales.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border border-[var(--border-default)] p-0 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-[1fr_110px] gap-[var(--space-4)] border-b border-[var(--border-subtle)] bg-[var(--color-brand-500)] px-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-inverse)] md:grid-cols-[1.2fr_1.8fr_110px]">
        <span>Línea</span>
        <span className="hidden md:block">Descripción</span>
        <span className="text-right">Estado</span>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {lines.map((line) => (
          <article
            key={line.id}
            className="grid grid-cols-[1fr_100px] gap-[var(--space-4)] px-[var(--space-4)] py-[var(--space-3)] transition-colors hover:bg-[var(--surface-subtle)] md:grid-cols-[1.2fr_1.8fr_110px] md:items-center"
          >
            <div className="min-w-0">
              <p className="truncate text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">
                {line.name}
              </p>
              <p className="mt-1 truncate text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                {line.code}
              </p>
              <p className="mt-2 line-clamp-2 text-[length:var(--text-sm)] text-[var(--text-secondary)] md:hidden">
                {line.description || 'Sin descripción registrada.'}
              </p>
            </div>

            <p className="hidden text-[length:var(--text-sm)] font-normal leading-5 text-[var(--text-secondary)] md:block">
              {line.description || 'Sin descripción registrada.'}
            </p>

            <div className="flex justify-end">
              <span className="rounded-full bg-[var(--color-success-bg)] px-[var(--space-3)] py-[var(--space-1)] text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--color-success)]">
                {line.active ? 'Activa' : 'Inactiva'}
              </span>
            </div>
          </article>
        ))}
      </div>
    </Card>
  );
}
