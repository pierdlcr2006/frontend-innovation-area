import type { ReactNode } from 'react';
import { AdminResourceToolbar } from '../admin/AdminResourceToolbar';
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
    <AdminResourceToolbar
      search={{
        ariaLabel: 'Buscar proyectos',
        value: filters.search ?? '',
        placeholder: 'Buscar por nombre o resumen',
        onChange: (search) => onChange({ ...filters, search, page: 0 }),
      }}
      filters={[
        {
          ariaLabel: 'Filtrar proyectos por sede',
          value: filters.campusCode || 'all',
          placeholder: 'Sede',
          options: campuses,
          onChange: (value) => onChange({ ...filters, campusCode: value === 'all' ? undefined : value, page: 0 }),
        },
        {
          ariaLabel: 'Filtrar proyectos por línea',
          value: filters.innovationLineCode || 'all',
          placeholder: 'Línea de innovación',
          options: innovationLines,
          onChange: (value) => onChange({ ...filters, innovationLineCode: value === 'all' ? undefined : value, page: 0 }),
        },
        {
          ariaLabel: 'Filtrar proyectos por estado',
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
