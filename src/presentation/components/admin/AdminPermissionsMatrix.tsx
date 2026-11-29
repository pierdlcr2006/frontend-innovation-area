import { useMemo } from 'react';
import { Check, Minus, KeyRound, FolderKey, ShieldCheck, UserCog, UsersRound } from 'lucide-react';
import { Loading } from '../ui/Spinner';
import type { AccessPermissionSummary, AccessRoleSummary } from '@domain';

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ADMIN: 'Administrador',
  INNOVATION_ADMIN: 'Admin. Innovación',
  TEACHER: 'Docente',
  STUDENT: 'Participante',
  APPLICANT: 'Postulante',
  GUEST: 'Invitado',
};

const ROLE_ORDER = [
  'ADMIN',
  'INNOVATION_ADMIN',
  'TEACHER',
  'STUDENT',
  'APPLICANT',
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
  isLoading: boolean;
  emptyMessage?: string;
  tourId?: string;
  rolesTourId?: string;
}

export function AdminPermissionsMatrix({
  roles,
  permissions,
  rolePermissions,
  isLoading,
  emptyMessage = 'No hay permisos activos disponibles con los filtros actuales.',
  tourId,
  rolesTourId,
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
      <div data-tour={tourId} className="w-full rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-5)] shadow-[var(--shadow-card)]">
        <Loading message="Cargando matriz de permisos..." />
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
            <tr className="bg-[var(--surface-subtle)]/50">
              <th scope="col" className="sticky left-0 z-10 w-40 min-w-40 max-w-40 sm:w-auto sm:min-w-[280px] sm:max-w-none bg-[var(--surface-subtle)] px-[var(--space-5)] py-[var(--space-4)] text-xs font-extrabold uppercase tracking-[var(--tracking-label)] text-[var(--text-secondary)] border-r border-b border-[var(--border-default)]">
                Permiso
              </th>
              {activeRoles.map((role) => (
                <th
                  key={role.code}
                  scope="col"
                  data-tour={role.code === 'ADMIN' ? rolesTourId : undefined}
                  className="bg-[var(--surface-subtle)] px-[var(--space-4)] py-[var(--space-4)] text-center min-w-[120px] border-b border-[var(--border-default)]"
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

                {group.permissions.map((permission) => (
                  <tr
                    key={permission.code}
                    className="group border-b border-[var(--border-subtle)] hover:bg-[var(--surface-subtle)]/20 transition-colors"
                  >
                    <th scope="row" className="sticky left-0 z-10 max-w-40 text-left sm:max-w-none bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)] border-r border-[var(--border-default)] group-hover:bg-[var(--surface-subtle)]/30 transition-colors">
                      <span className="block text-sm font-bold text-[var(--text-primary)]">
                        {permission.description}
                      </span>
                      <span className="mt-[var(--space-1)] block break-all font-mono text-[10px] font-bold text-[var(--text-muted)]">
                        {permission.code}
                      </span>
                    </th>

                    {activeRoles.map((role) => {
                      const hasPermission = rolePermissions[role.code]?.includes(permission.code) ?? false;

                      return (
                        <td
                          key={role.code}
                          className="px-[var(--space-4)] py-[var(--space-4)] text-center align-middle"
                        >
                          <div className="flex items-center justify-center min-h-[36px]">
                            <span className="sr-only">{hasPermission ? 'Permitido' : 'Sin permiso'}</span>
                            {hasPermission ? (
                              <div className="flex size-6 items-center justify-center rounded-full bg-[var(--color-brand-500)] text-[var(--text-inverse)] shadow-[var(--shadow-xs)]">
                                <Check size={14} aria-hidden="true" strokeWidth={3} />
                              </div>
                            ) : (
                              <div className="flex size-6 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-muted)]">
                                <Minus size={14} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </div>
  );
}
