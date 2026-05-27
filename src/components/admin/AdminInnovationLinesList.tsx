import { Layers3 } from 'lucide-react';
import { AdminDataTable, type AdminDataTableColumn } from '../ui/AdminDataTable';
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

  const columns: AdminDataTableColumn<InnovationLine>[] = [
    {
      key: 'line',
      header: 'Línea',
      render: (line) => (
        <div className="min-w-0">
          <p className="truncate text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">
            {line.name}
          </p>
          <p className="mt-1 truncate text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {line.code}
          </p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Descripción',
      render: (line) => (
        <p className="text-[length:var(--text-sm)] font-normal leading-5 text-[var(--text-secondary)]">
          {line.description || 'Sin descripción registrada.'}
        </p>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      headerClassName: 'text-right',
      cellClassName: 'flex justify-end',
      render: (line) => (
        <span className="rounded-full bg-[var(--color-success-bg)] px-[var(--space-3)] py-[var(--space-1)] text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--color-success)]">
          {line.active ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
  ];

  return (
    <AdminDataTable
      items={lines}
      columns={columns}
      getRowKey={(line) => line.id}
      gridTemplateColumns="1.2fr 1.8fr 110px"
    />
  );
}
