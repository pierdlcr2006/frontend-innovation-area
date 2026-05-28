import { AdminResourceToolbar } from './AdminResourceToolbar';

export type InnovationLineStatusFilter = 'all' | 'active' | 'inactive';

type AdminInnovationLinesToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  status: InnovationLineStatusFilter;
  onStatusChange: (value: InnovationLineStatusFilter) => void;
  onCreate: () => void;
  disabled?: boolean;
};

export function AdminInnovationLinesToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onCreate,
  disabled = false,
}: AdminInnovationLinesToolbarProps) {
  return (
    <AdminResourceToolbar
      search={{
        ariaLabel: 'Buscar líneas de innovación',
        value: search,
        placeholder: 'Buscar por código, nombre o descripción',
        onChange: onSearchChange,
      }}
      filters={[
        {
          ariaLabel: 'Filtrar líneas por estado',
          value: status,
          placeholder: 'Estado',
          options: [
            { value: 'all', label: 'Todos los estados' },
            { value: 'active', label: 'Activas' },
            { value: 'inactive', label: 'Inactivas' },
          ],
          onChange: (value) => onStatusChange(value as InnovationLineStatusFilter),
        },
      ]}
      actionLabel="Crear línea"
      onAction={onCreate}
      actionDisabled={disabled}
    />
  );
}
