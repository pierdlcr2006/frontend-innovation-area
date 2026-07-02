import { Loader2 } from 'lucide-react';
import { Switch } from '../ui/Switch';
import { Badge } from '../ui/Badge';
import type { AccessPermissionSummary } from '@domain';

interface AdminPermissionPickerProps {
  permissions: AccessPermissionSummary[];
  selectedCodes: string[];
  isLoading: boolean;
  disabled: boolean;
  error?: string | null;
  onChange: (codes: string[]) => void;
}

export function AdminPermissionPicker({
  permissions,
  selectedCodes,
  isLoading,
  disabled,
  error,
  onChange,
}: AdminPermissionPickerProps) {
  const selected = new Set(selectedCodes);

  const toggle = (code: string) => {
    if (selected.has(code)) {
      onChange(selectedCodes.filter((current) => current !== code));
      return;
    }
    onChange([...selectedCodes, code]);
  };

  const grouped = permissions.reduce<Record<string, AccessPermissionSummary[]>>((acc, permission) => {
    const moduleName = permission.module || 'GENERAL';
    acc[moduleName] = acc[moduleName] ?? [];
    acc[moduleName].push(permission);
    return acc;
  }, {});
  const modules = Object.keys(grouped).sort();

  return (
    <section data-modal-step className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
      <div className="flex flex-col gap-[var(--space-2)] sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-[var(--space-1)]">
          <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Permisos</p>
          <p className="text-sm text-[var(--text-muted)]">Selecciona los permisos que tendrá este rol.</p>
        </div>
        {selectedCodes.length > 0 && (
          <span className="inline-flex w-fit items-center rounded-[var(--radius-full)] bg-[var(--surface-subtle)] px-[var(--space-3)] py-[var(--space-1)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {selectedCodes.length} seleccionados
          </span>
        )}
      </div>

      {isLoading && (
        <div className="mt-[var(--space-4)] flex min-h-[64px] items-center gap-[var(--space-2)] text-sm font-bold text-[var(--text-muted)]">
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          Cargando permisos disponibles
        </div>
      )}

      {!isLoading && error && (
        <p className="mt-[var(--space-4)] rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-xs font-bold text-[var(--color-danger)]">
          {error}
        </p>
      )}

      {!isLoading && !error && permissions.length === 0 && (
        <p className="mt-[var(--space-4)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-3)] text-xs font-bold text-[var(--text-muted)]">
          No hay permisos disponibles para asignar.
        </p>
      )}

      {!isLoading && !error && modules.length > 0 && (
        <div className="mt-[var(--space-4)] flex flex-col gap-[var(--space-4)]">
          {modules.map((moduleName) => (
            <div key={moduleName} className="space-y-[var(--space-2)]">
              <Badge variant="neutral" size="sm">{moduleName}</Badge>
              <div className="grid grid-cols-1 gap-[var(--space-2)] md:grid-cols-2 xl:grid-cols-3">
                {grouped[moduleName].map((permission) => {
                  const isSelected = selected.has(permission.code);
                  return (
                    <button
                      key={permission.code}
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      className={[
                        'group flex min-h-[56px] items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-3)] text-left shadow-[var(--shadow-xs)] transition-all duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-[var(--border-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60',
                        isSelected
                          ? 'bg-[var(--color-brand-50)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
                          : 'bg-[var(--surface-base)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] hover:shadow-[var(--shadow-card)]',
                      ].join(' ')}
                      onClick={() => toggle(permission.code)}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-black text-[var(--text-primary)]">{permission.code}</span>
                        <span className="block truncate text-xs text-[var(--text-muted)]">{permission.description}</span>
                      </span>
                      <Switch checked={isSelected} readOnly disabled={disabled} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
