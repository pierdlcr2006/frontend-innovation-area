import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { USER_MANAGEMENT_PERMISSIONS } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { AccessPermissionSummary, AccessRoleSummary } from '@domain';

type AccessState = {
  roles: AccessRoleSummary[];
  permissions: AccessPermissionSummary[];
  rolePermissions: Record<string, string[]>;
  isLoading: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useAccessManagement() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const grantedPermissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const [state, setState] = useState<AccessState>({
    roles: [],
    permissions: [],
    rolePermissions: {},
    isLoading: true,
    error: null,
  });

  const capabilities = useMemo(() => {
    const grants = new Set(grantedPermissions);
    return {
      canReadRoles: grants.has(USER_MANAGEMENT_PERMISSIONS.readRoles),
    };
  }, [grantedPermissions]);

  const loadAccessCatalog = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    if (!capabilities.canReadRoles) {
      setState((current) => ({ ...current, isLoading: false, error: 'Tu sesión no tiene ROLE_READ para consultar roles y permisos.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return Promise.all([
      container.access.listRoles.execute(signal),
      container.access.listPermissions.execute(signal),
    ])
      .then(async ([roles, availablePermissions]) => {
        const activeRoles = roles.filter((role) => role.active);

        const roleDetails = await Promise.all(
          activeRoles.map((role) => container.access.getRole.execute(role.code, signal))
        );

        const rolePermissions: Record<string, string[]> = {};
        roleDetails.forEach((detail) => {
          if (detail) {
            rolePermissions[detail.code] = detail.permissions.map((p) => p.code).sort();
          }
        });

        setState((current) => ({
          ...current,
          roles,
          permissions: availablePermissions,
          rolePermissions,
          isLoading: false,
        }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({
          ...current,
          roles: [],
          permissions: [],
          rolePermissions: {},
          isLoading: false,
          error: getErrorMessage(error),
        }));
      });
  }, [accessToken, capabilities.canReadRoles]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAccessCatalog(controller.signal);
    return () => controller.abort();
  }, [loadAccessCatalog]);

  return {
    roles: state.roles,
    permissions: state.permissions,
    rolePermissions: state.rolePermissions,
    isLoading: state.isLoading,
    error: state.error,
    capabilities,
    reload: () => loadAccessCatalog(),
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
