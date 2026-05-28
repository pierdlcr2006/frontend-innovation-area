import { Layers3 } from 'lucide-react';
import { AdminDataTable, type AdminDataTableColumn } from '../ui/AdminDataTable';
import { Card } from '../ui/Card';
import { InnovationLineStatusBadge } from './AdminStatusBadge';
import type { InnovationLine } from '../../features/admin/types';

type AdminInnovationLinesListProps = {
  lines: InnovationLine[];
  isLoading: boolean;
};

export function AdminInnovationLinesList({ lines, isLoading }: AdminInnovationLinesListProps) {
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
      render: (line) => <InnovationLineStatusBadge active={line.active} />,
    },
  ];

  const emptyState = (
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

  return (
    <AdminDataTable
      items={lines}
      columns={columns}
      getRowKey={(line) => line.id}
      gridTemplateColumns="1.2fr 1.8fr 110px"
      isLoading={isLoading}
      loadingRows={4}
      emptyState={emptyState}
    />
  );
}
