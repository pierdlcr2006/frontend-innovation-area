import { KeyRound, LockKeyhole, ShieldCheck, UserCog, UsersRound } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { Switch } from '../ui/Switch';
import type { AccessPermissionSummary } from '../../features/admin/types';

type PermissionGroup = {
  module: string;
  permissions: AccessPermissionSummary[];
};

function getModuleIcon(module: string) {
  const normalizedModule = module.toLowerCase();

  if (normalizedModule.includes('auth')) return KeyRound;
  if (normalizedModule.includes('user')) return UsersRound;
  if (normalizedModule.includes('role')) return ShieldCheck;

  return UserCog;
}

interface AdminPermissionsMatrixProps {
  groups: PermissionGroup[];
  selectedPermissionCodes: string[];
  disabled: boolean;
  isLoading: boolean;
  emptyMessage?: string;
  onTogglePermission: (permissionCode: string) => void;
}

export function AdminPermissionsMatrix({
  groups,
  selectedPermissionCodes,
  disabled,
  isLoading,
  emptyMessage = 'No hay permisos activos disponibles.',
  onTogglePermission,
}: AdminPermissionsMatrixProps) {
  const selected = new Set(selectedPermissionCodes);

  if (isLoading) {
    return (
      <div className="space-y-[var(--space-4)]">
        <Skeleton className="h-[96px] rounded-[var(--radius-lg)]" />
        <Skeleton className="h-[140px] rounded-[var(--radius-lg)]" />
        <Skeleton className="h-[140px] rounded-[var(--radius-lg)]" />
      </div>
    );
  }

  if (!groups.length) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)] text-sm font-bold text-[var(--text-muted)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)]">
      {groups.map((group) => {
        const ModuleIcon = getModuleIcon(group.module);

        return (
        <section key={group.module} className="border-b border-[var(--border-default)] p-[var(--space-4)] last:border-b-0 md:p-[var(--space-5)]">
          <div className="mb-[var(--space-4)] flex items-center justify-between gap-[var(--space-3)]">
            <div className="flex min-w-0 items-center gap-[var(--space-3)]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]">
                <ModuleIcon size={17} aria-hidden="true" />
              </span>
              <h3 className="truncate text-md font-black text-[var(--text-primary)]">
                {group.module}
              </h3>
            </div>
          </div>

          <div className="grid gap-[var(--space-3)] xl:grid-cols-2">
            {group.permissions.map((permission) => {
              const isSelected = selected.has(permission.code);

              return (
                <Button
                  key={permission.code}
                  type="button"
                  variant="outlined"
                  aria-pressed={isSelected}
                  aria-disabled={disabled}
                  className={[
                    'h-auto min-h-[76px] w-full items-center justify-between rounded-[var(--radius-md)] border-[var(--border-default)] px-[var(--space-4)] py-[var(--space-3)] normal-case tracking-normal shadow-none',
                    'bg-[var(--surface-base)] hover:bg-[var(--surface-subtle)]',
                    isSelected && 'bg-[var(--surface-base)]',
                    disabled && 'cursor-not-allowed hover:bg-[var(--surface-base)]',
                  ].filter(Boolean).join(' ')}
                  onClick={() => {
                    if (!disabled) onTogglePermission(permission.code);
                  }}
                >
                  <span className="flex min-w-0 items-center gap-[var(--space-4)] text-left">
                    <Switch
                      checked={isSelected}
                      readOnly
                      disabled={disabled}
                    />
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-500)]">
                      <ModuleIcon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-black text-[var(--text-primary)]">{permission.code}</span>
                      <span className="mt-[var(--space-1)] block text-xs leading-5 text-[var(--text-muted)]">{permission.description}</span>
                    </span>
                  </span>
                  <span className="ml-[var(--space-3)] shrink-0 text-[var(--text-muted)]">
                    {disabled ? <LockKeyhole size={16} aria-hidden="true" /> : (
                      <Badge
                        variant="neutral"
                        size="sm"
                        className={isSelected ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-500)]' : undefined}
                      >
                        {isSelected ? 'Activo' : 'Libre'}
                      </Badge>
                    )}
                  </span>
                </Button>
              );
            })}
          </div>
        </section>
        );
      })}
    </div>
  );
}
