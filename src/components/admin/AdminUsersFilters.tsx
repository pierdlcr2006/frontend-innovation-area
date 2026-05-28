import type { ReactNode } from 'react';
import { AdminResourceToolbar } from './AdminResourceToolbar';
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
    <AdminResourceToolbar
      search={{
        ariaLabel: 'Buscar usuarios',
        value: filters.search ?? '',
        placeholder: 'Buscar por nombre o correo',
        onChange: (search) => onChange({ ...filters, search, page: 0 }),
      }}
      filters={[
        {
          ariaLabel: 'Filtrar usuarios por tipo',
          value: filters.userType || 'all',
          placeholder: 'Tipo',
          options: userTypes,
          onChange: (value) => onChange({ ...filters, userType: value === 'all' ? undefined : value, page: 0 }),
        },
        {
          ariaLabel: 'Filtrar usuarios por estado',
          value: filters.status || 'all',
          placeholder: 'Estado',
          options: statuses,
          onChange: (value) => onChange({ ...filters, status: value === 'all' ? undefined : value, page: 0 }),
        },
      ]}
      action={action}
    />
  );
}
