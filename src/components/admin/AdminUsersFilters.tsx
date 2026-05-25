import { Filter, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Input } from '../ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import type { SearchUsersParams, UserStatus, UserType } from '../../features/admin/types';

const userTypes: Array<{ value: UserType | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'COORDINATOR', label: 'Coordinador' },
  { value: 'TEACHER', label: 'Docente' },
  { value: 'STUDENT', label: 'Estudiante' },
  { value: 'STAFF', label: 'Staff' },
];

const statuses: Array<{ value: UserStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'DISABLED', label: 'Deshabilitado' },
  { value: 'PENDING', label: 'Pendiente' },
];

interface AdminUsersFiltersProps {
  filters: SearchUsersParams;
  onChange: (filters: SearchUsersParams) => void;
  action?: ReactNode;
}

export function AdminUsersFilters({ filters, onChange, action }: AdminUsersFiltersProps) {
  return (
    <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-[var(--space-3)] xl:grid-cols-[minmax(320px,1fr)_210px_210px_auto]">
        <Input
          aria-label="Buscar usuarios"
          icon={<Search size={18} />}
          value={filters.search ?? ''}
          onChange={(event) => onChange({ ...filters, search: event.target.value, page: 0 })}
          placeholder="Buscar por nombre o correo"
          className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          iconClassName="text-[var(--text-muted)]"
        />

        <Select
          value={filters.userType || 'all'}
          onValueChange={(value) => onChange({ ...filters, userType: value === 'all' ? undefined : value, page: 0 })}
        >
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            {userTypes.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select
          value={filters.status || 'all'}
          onValueChange={(value) => onChange({ ...filters, status: value === 'all' ? undefined : value, page: 0 })}
        >
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <span className="flex items-center gap-[var(--space-2)]">
              <Filter size={16} aria-hidden="true" />
              <SelectValue placeholder="Estado" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {action && <div className="flex xl:justify-end">{action}</div>}
      </div>
    </section>
  );
}
