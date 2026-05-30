import { useMemo } from 'react';
import { KeyRound, LockKeyhole, FolderKey, ShieldCheck, UserCog, UsersRound } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';
import type { AccessPermissionSummary, AccessRoleSummary } from '../../features/admin/types';

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPER_ADMIN: 'Super Administrador',
  INNOVATION_ADMIN: 'Admin. Innovación',
  INNOVATION_COORDINATOR: 'Coordinador Innovación',
  TEACHER: 'Docente',
  STUDENT: 'Participante',
  GUEST: 'Invitado',
};

const ROLE_ORDER = [
  'SUPER_ADMIN',
  'ADMIN',
  'INNOVATION_ADMIN',
  'INNOVATION_COORDINATOR',
  'TEACHER',
  'STUDENT',
  'GUEST',
];

function getRoleDisplayName(roleCode: string, fallbackName: string) {
  return ROLE_DISPLAY_NAMES[roleCode] ?? fallbackName;
}

function getModuleIcon(module: string) {
  const normalizedModule = module.toLowerCase();
  if (normalizedModule.includes('auth')) return KeyRound;
  if (normalizedModule.includes('user')) return UsersRound;
  if (normalizedModule.includes('role')) return ShieldCheck;
  if (normalizedModule.includes('project')) return FolderKey;
  return UserCog;
}

function groupPermissions(permissions: AccessPermissionSummary[]) {
  const groups = new Map<string, AccessPermissionSummary[]>();

  permissions.forEach((permission) => {
    const moduleName = permission.module || 'GENERAL';
    const current = groups.get(moduleName) ?? [];
    current.push(permission);
    groups.set(moduleName, current);
  });

  return [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([module, modulePermissions]) => ({
      module,
      permissions: [...modulePermissions].sort((left, right) => left.code.localeCompare(right.code)),
    }));
}

interface AdminPermissionsMatrixProps {
  roles: AccessRoleSummary[];
  permissions: AccessPermissionSummary[];
  rolePermissions: Record<string, string[]>;
  disabled: boolean;
  isLoading: boolean;
  emptyMessage?: string;
  tourId?: string;
  rolesTourId?: string;
  togglesTourId?: string;
  onTogglePermission: (roleCode: string, permissionCode: string) => void;
}

export function AdminPermissionsMatrix({
  roles,
  permissions,
  rolePermissions,
  disabled,
  isLoading,
  emptyMessage = 'No hay permisos activos disponibles con los filtros actuales.',
  tourId,
  rolesTourId,
  togglesTourId,
  onTogglePermission,
}: AdminPermissionsMatrixProps) {
  
  const activeRoles = useMemo(() => {
    const list = roles.filter((r) => r.active);
    return [...list].sort((a, b) => {
      const idxA = ROLE_ORDER.indexOf(a.code);
      const idxB = ROLE_ORDER.indexOf(b.code);
      const orderA = idxA === -1 ? 999 : idxA;
      const orderB = idxB === -1 ? 999 : idxB;
      return orderA - orderB;
    });
  }, [roles]);
  
  const groups = useMemo(() => groupPermissions(permissions), [permissions]);

  if (isLoading) {
    return (
      <div data-tour={tourId} className="w-full space-y-[var(--space-4)] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-5)] shadow-[var(--shadow-card)]">
        <div className="flex gap-[var(--space-4)] border-b border-[var(--border-default)] pb-[var(--space-4)]">
          <Skeleton className="h-6 w-[200px]" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="space-y-[var(--space-3)]">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (activeRoles.length === 0) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)] text-center text-sm font-bold text-[var(--text-muted)]">
        No hay roles activos para mostrar en la matriz.
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-[var(--space-5)] text-center text-sm font-bold text-[var(--text-muted)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div data-tour={tourId} className="w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-card)]">
      <div className="w-full overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[800px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-default)] bg-[var(--surface-subtle)]/50">
              {/* Sticky Corner Header */}
              <th className="sticky left-0 z-20 min-w-[280px] bg-[var(--surface-subtle)] px-[var(--space-5)] py-[var(--space-4)] text-xs font-extrabold uppercase tracking-[var(--tracking-label)] text-[var(--text-secondary)] border-r border-[var(--border-default)]">
                Permiso
              </th>
              {activeRoles.map((role) => (
                <th
                  key={role.code}
                  data-tour={role.code === 'ADMIN' ? rolesTourId : undefined}
                  className="px-[var(--space-4)] py-[var(--space-4)] text-center min-w-[120px]"
                >
                  <span className="block text-sm font-black text-[var(--color-brand-500)]">
                    {getRoleDisplayName(role.code, role.name)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
            {groups.map((group) => {
              const ModuleIcon = getModuleIcon(group.module);

              return (
                <tbody key={group.module}>
                  {/* Group Header Row */}
                  <tr className="bg-[var(--surface-subtle)]/30 border-b border-[var(--border-subtle)]">
                    <td
                      colSpan={activeRoles.length + 1}
                      className="px-[var(--space-5)] py-[var(--space-3)] text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]"
                    >
                      <div className="flex items-center gap-[var(--space-2)]">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]">
                          <ModuleIcon size={14} aria-hidden="true" />
                        </span>
                        <span>{group.module}</span>
                      </div>
                    </td>
                  </tr>

                  {/* Permission Rows */}
                  {group.permissions.map((permission) => {
                    return (
                      <tr
                        key={permission.code}
                        className="group border-b border-[var(--border-subtle)] hover:bg-[var(--surface-subtle)]/20 transition-colors"
                      >
                        {/* Sticky Permission Details Column */}
                        <td className="sticky left-0 z-10 bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)] border-r border-[var(--border-default)] group-hover:bg-[var(--surface-subtle)]/30 transition-colors">
                          <span className="block text-sm font-bold text-[var(--text-primary)]">
                            {permission.description}
                          </span>
                          <span className="mt-[var(--space-1)] block font-mono text-[10px] font-bold text-[var(--text-muted)]">
                            {permission.code}
                          </span>
                        </td>

                        {/* Interactive Checkbox cells for each Role */}
                        {activeRoles.map((role) => {
                          const isSuperAdmin = role.code === 'SUPER_ADMIN';
                          const hasPermission = isSuperAdmin || (rolePermissions[role.code]?.includes(permission.code) ?? false);
                          
                          // SUPER_ADMIN has immutable permissions. Also respect parent disabled state.
                          const inputDisabled = disabled || isSuperAdmin;

                          return (
                            <td
                              key={role.code}
                              className="px-[var(--space-4)] py-[var(--space-4)] text-center align-middle"
                            >
                              <div className="flex items-center justify-center min-h-[36px]">
                                {inputDisabled && isSuperAdmin ? (
                                  <div className="flex size-6 items-center justify-center rounded-full bg-[var(--color-brand-500)]/10 text-[var(--color-brand-500)]" title="Super Administrador tiene todos los permisos por defecto">
                                    <LockKeyhole size={14} aria-hidden="true" />
                                  </div>
                                ) : (
                                  <label className="relative flex items-center justify-center cursor-pointer p-2 rounded-full hover:bg-[var(--surface-subtle)] transition-colors">
                                    <input
                                      data-tour={role.code === 'ADMIN' && group.permissions[0]?.code === permission.code ? togglesTourId : undefined}
                                      type="checkbox"
                                      checked={hasPermission}
                                      disabled={inputDisabled}
                                      onChange={() => onTogglePermission(role.code, permission.code)}
                                      aria-label={`Permiso ${permission.code} para ${role.name}`}
                                      className="size-5 cursor-pointer rounded-[var(--radius-xs)] border-[var(--border-strong)] bg-[var(--surface-base)] accent-[var(--color-brand-500)] transition-all focus:ring-[var(--color-brand-500)] focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-40"
                                      style={{ accentColor: 'var(--color-brand-500)' }}
                                    />
                                  </label>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              );
            })}
        </table>
      </div>
    </div>
  );
}
