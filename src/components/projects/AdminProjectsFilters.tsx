import { Filter, Search, MapPin, Tag } from 'lucide-react';
import type { ReactNode } from 'react';
import { Input } from '../ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import type { AdminProjectSearchParams } from '../../features/admin/types';

const campuses = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const innovationLines = [
  { value: 'all', label: 'Todas las líneas' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
];

const statuses = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'SUBMITTED', label: 'Presentado' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'APPROVED', label: 'Aprobado' },
  { value: 'REJECTED', label: 'Rechazado' },
  { value: 'INCUBATION', label: 'En incubación' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'ARCHIVED', label: 'Archivado' }
];

interface AdminProjectsFiltersProps {
  filters: AdminProjectSearchParams;
  onChange: (filters: AdminProjectSearchParams) => void;
  action?: ReactNode;
}

export function AdminProjectsFilters({ filters, onChange, action }: AdminProjectsFiltersProps) {
  return (
    <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2 xl:grid-cols-[minmax(280px,1.2fr)_180px_180px_180px_auto]">
        
        {/* Search */}
        <Input
          aria-label="Buscar proyectos"
          icon={<Search size={18} />}
          value={filters.search ?? ''}
          onChange={(event) => onChange({ ...filters, search: event.target.value, page: 0 })}
          placeholder="Buscar por nombre o resumen"
          className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          iconClassName="text-[var(--text-muted)]"
        />

        {/* Campus Filter */}
        <Select
          value={filters.campusCode || 'all'}
          onValueChange={(value) => onChange({ ...filters, campusCode: value === 'all' ? undefined : value, page: 0 })}
        >
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <span className="flex items-center gap-[var(--space-2)]">
              <MapPin size={16} aria-hidden="true" className="text-[var(--text-muted)]" />
              <SelectValue placeholder="Sede" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {campuses.map((camp) => <SelectItem key={camp.value} value={camp.value}>{camp.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Line Filter */}
        <Select
          value={filters.innovationLineCode || 'all'}
          onValueChange={(value) => onChange({ ...filters, innovationLineCode: value === 'all' ? undefined : value, page: 0 })}
        >
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <span className="flex items-center gap-[var(--space-2)]">
              <Tag size={16} aria-hidden="true" className="text-[var(--text-muted)]" />
              <SelectValue placeholder="Línea de Innovación" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {innovationLines.map((line) => <SelectItem key={line.value} value={line.value}>{line.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={filters.status || 'all'}
          onValueChange={(value) => onChange({ ...filters, status: value === 'all' ? undefined : value, page: 0 })}
        >
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <span className="flex items-center gap-[var(--space-2)]">
              <Filter size={16} aria-hidden="true" className="text-[var(--text-muted)]" />
              <SelectValue placeholder="Estado" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Action Button Container */}
        {action && <div className="flex justify-start md:justify-end col-span-1 md:col-span-2 xl:col-span-1">{action}</div>}
      </div>
    </section>
  );
}
