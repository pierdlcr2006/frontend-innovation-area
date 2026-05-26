import { Filter, Plus, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';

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
    <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2 xl:grid-cols-[minmax(280px,1fr)_220px_auto]">
        <Input
          aria-label="Buscar líneas de innovación"
          icon={<Search size={18} aria-hidden="true" />}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar por código, nombre o descripción"
          className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          iconClassName="text-[var(--text-muted)]"
        />

        <Select value={status} onValueChange={(value) => onStatusChange(value as InnovationLineStatusFilter)}>
          <SelectTrigger className="h-[54px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]">
            <span className="flex items-center gap-[var(--space-2)]">
              <Filter size={16} aria-hidden="true" className="text-[var(--text-muted)]" />
              <SelectValue placeholder="Estado" />
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="active">Activas</SelectItem>
            <SelectItem value="inactive">Inactivas</SelectItem>
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="navy"
          disabled={disabled}
          onClick={onCreate}
          className="h-[54px] min-w-full rounded-full border-2 border-[var(--surface-base)] px-[var(--space-5)] text-[length:var(--text-xs)] text-[var(--text-inverse)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[220px]"
        >
          <Plus size={16} aria-hidden="true" />
          Crear línea
        </Button>
      </div>
    </section>
  );
}
