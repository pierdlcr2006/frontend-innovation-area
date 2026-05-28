import type { ChangeEvent, ReactNode } from 'react';
import { Input } from '../ui/Input';
import { AdminResourceToolbar } from './AdminResourceToolbar';
import type { AdminTeamSearchParams } from '../../features/admin/types';

const campuses = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const statuses = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

type AdminTeamsToolbarProps = {
  filters: AdminTeamSearchParams;
  onChange: (filters: AdminTeamSearchParams) => void;
  action?: ReactNode;
};

export function AdminTeamsToolbar({ filters, onChange, action }: AdminTeamsToolbarProps) {
  const updateTextFilter = (key: 'memberId' | 'projectId' | 'tag') => (
    event: ChangeEvent<HTMLInputElement>
  ) => onChange({ ...filters, [key]: event.target.value || undefined, page: 0 });

  return (
    <div className="space-y-[var(--space-3)]">
      <AdminResourceToolbar
        search={{
          ariaLabel: 'Buscar teams',
          value: filters.search ?? '',
          placeholder: 'Buscar teams por nombre o descripción',
          onChange: (search) => onChange({ ...filters, search, page: 0 }),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar teams por sede',
            value: filters.campusCode || 'all',
            placeholder: 'Sede',
            options: campuses,
            onChange: (value) => onChange({ ...filters, campusCode: value === 'all' ? undefined : value, page: 0 }),
          },
          {
            ariaLabel: 'Filtrar teams por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: statuses,
            onChange: (value) => onChange({ ...filters, status: value === 'all' ? undefined : value, page: 0 }),
          },
        ]}
        action={action}
      />

      <section className="grid grid-cols-1 gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)] md:grid-cols-3">
        <Input
          aria-label="Filtrar teams por miembro"
          value={filters.memberId ?? ''}
          onChange={updateTextFilter('memberId')}
          placeholder="memberId"
          className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
        <Input
          aria-label="Filtrar teams por proyecto"
          value={filters.projectId ?? ''}
          onChange={updateTextFilter('projectId')}
          placeholder="projectId"
          className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
        <Input
          aria-label="Filtrar teams por tag"
          value={filters.tag ?? ''}
          onChange={updateTextFilter('tag')}
          placeholder="tag"
          className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
        />
      </section>
    </div>
  );
}
