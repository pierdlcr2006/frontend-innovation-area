import { Loader2 } from 'lucide-react';
import { Switch } from '../ui/Switch';
import type { AccessRoleSummary } from '@domain';

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPER_ADMIN: 'Super administrador',
  INNOVATION_ADMIN: 'Administrador de innovación',
  INNOVATION_COORDINATOR: 'Coordinador de innovación',
  TEACHER: 'Docente',
  STUDENT: 'Participante',
  GUEST: 'Invitado',
  STAFF: 'Staff institucional',
};

interface AdminUserRolePickerProps {
  roles: AccessRoleSummary[];
  selectedRoleCodes: string[];
  isLoading: boolean;
  disabled: boolean;
  error?: string | null;
  onChange: (roleCodes: string[]) => void;
}

// El código de un rol asignado a un usuario (endpoint /v1/users/{id}) y el
// código del catálogo institucional (endpoint /v1/access/roles) deberían ser
// idénticos, pero se normalizan aquí para tolerar diferencias de mayúsculas o
// espacios entre ambos endpoints y así no perder la marca de "seleccionado".
function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export function AdminUserRolePicker({
  roles,
  selectedRoleCodes,
  isLoading,
  disabled,
  error,
  onChange,
}: AdminUserRolePickerProps) {
  const selected = new Set(selectedRoleCodes.map(normalizeCode));
  const activeRoles = roles.filter((role) => role.active);

  const toggleRole = (roleCode: string) => {
    if (selected.has(normalizeCode(roleCode))) {
      onChange(selectedRoleCodes.filter((code) => normalizeCode(code) !== normalizeCode(roleCode)));
      return;
    }

    onChange([...selectedRoleCodes, roleCode]);
  };

  return (
    <section data-modal-step className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
      <div className="flex flex-col gap-[var(--space-2)] sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-[var(--space-1)]">
          <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Roles</p>
          <p className="text-sm text-[var(--text-muted)]">Asigna uno o varios roles activos al usuario.</p>
        </div>
        {selectedRoleCodes.length > 0 && (
          <span className="inline-flex w-fit items-center rounded-[var(--radius-full)] bg-[var(--surface-subtle)] px-[var(--space-3)] py-[var(--space-1)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {selectedRoleCodes.length} seleccionados
          </span>
        )}
      </div>

      {isLoading && (
        <div className="mt-[var(--space-4)] flex min-h-[64px] items-center gap-[var(--space-2)] text-sm font-bold text-[var(--text-muted)]">
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          Cargando roles institucionales
        </div>
      )}

      {!isLoading && error && (
        <p className="mt-[var(--space-4)] rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-xs font-bold text-[var(--color-danger)]">
          {error}
        </p>
      )}

      {!isLoading && !error && roles.length === 0 && (
        <p className="mt-[var(--space-4)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-3)] text-xs font-bold text-[var(--text-muted)]">
          No hay roles disponibles para asignar.
        </p>
      )}

      {!isLoading && !error && roles.length > 0 && activeRoles.length === 0 && (
        <p className="mt-[var(--space-4)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-3)] text-xs font-bold text-[var(--text-muted)]">
          No hay roles activos disponibles para asignar.
        </p>
      )}

      {!isLoading && !error && activeRoles.length > 0 && (
        <div className="mt-[var(--space-4)] grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2">
          {activeRoles.map((role) => {
            const isSelected = selected.has(normalizeCode(role.code));

            return (
              <button
                key={role.code}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                className={[
                  "group flex min-h-[64px] items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-lg)] border px-[var(--space-4)] py-[var(--space-3)] text-left shadow-[var(--shadow-xs)] transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-[var(--border-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60",
                  isSelected
                    ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--text-primary)]"
                    : "border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]",
                ].join(' ')}
                onClick={() => toggleRole(role.code)}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black text-[var(--text-primary)]">
                    {ROLE_DISPLAY_NAMES[role.code] ?? role.name}
                  </span>
                </span>
                <Switch
                  checked={isSelected}
                  readOnly
                  disabled={disabled}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
