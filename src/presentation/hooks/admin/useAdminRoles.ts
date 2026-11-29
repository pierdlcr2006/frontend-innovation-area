import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { USER_MANAGEMENT_PERMISSIONS } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { AccessPermissionSummary, AccessRoleDetail, AccessRoleSummary } from '@domain';
import type { CreateRolePayload, UpdateRolePayload } from '@application/dtos';

type AdminRolesState = {
  roles: AccessRoleSummary[];
  permissions: AccessPermissionSummary[];
  selectedRole: AccessRoleDetail | null;
  isLoading: boolean;
  isLoadingPermissions: boolean;
  isLoadingDetail: boolean;
  isMutating: boolean;
  error: string | null;
  permissionsError: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useAdminRoles() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const grantedPermissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const [state, setState] = useState<AdminRolesState>({
    roles: [],
    permissions: [],
    selectedRole: null,
    isLoading: true,
    isLoadingPermissions: true,
    isLoadingDetail: false,
    isMutating: false,
    error: null,
    permissionsError: null,
  });

  const capabilities = useMemo(() => {
    const grants = new Set(grantedPermissions);
    return {
      canReadRoles: grants.has(USER_MANAGEMENT_PERMISSIONS.readRoles),
      canAssignRole: grants.has(USER_MANAGEMENT_PERMISSIONS.assignRole),
    };
  }, [grantedPermissions]);

  const loadRoles = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    if (!capabilities.canReadRoles) {
      setState((current) => ({ ...current, isLoading: false, error: 'Tu sesión no tiene ROLE_READ para consultar roles.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return container.access.listRoles.execute(signal)
      .then((roles) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, roles, isLoading: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, roles: [], isLoading: false, error: getErrorMessage(error) }));
      });
  }, [accessToken, capabilities.canReadRoles]);

  const loadPermissions = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, isLoadingPermissions: false, permissionsError: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoadingPermissions: true, permissionsError: null }));

    return container.access.listPermissions.execute(signal)
      .then((permissions) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, permissions, isLoadingPermissions: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, permissions: [], isLoadingPermissions: false, permissionsError: getErrorMessage(error) }));
      });
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadRoles(controller.signal);
    return () => controller.abort();
  }, [loadRoles]);

  useEffect(() => {
    const controller = new AbortController();
    void loadPermissions(controller.signal);
    return () => controller.abort();
  }, [loadPermissions]);

  const selectRole = useCallback(async (roleCode: string) => {
    if (!accessToken) return null;

    setState((current) => ({ ...current, isLoadingDetail: true, error: null }));
    try {
      const detail = await container.access.getRole.execute(roleCode);
      setState((current) => ({ ...current, selectedRole: detail, isLoadingDetail: false }));
      return detail;
    } catch (error) {
      setState((current) => ({ ...current, isLoadingDetail: false, error: getErrorMessage(error) }));
      return null;
    }
  }, [accessToken]);

  const createRole = useCallback(async (payload: CreateRolePayload) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const created = await container.access.createRole.execute(payload);
      setState((current) => ({
        ...current,
        roles: [{ code: created.code, name: created.name, description: created.description, active: created.active }, ...current.roles],
        isMutating: false,
      }));
      return created;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, []);

  const updateRole = useCallback(async (roleCode: string, payload: UpdateRolePayload) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const updated = await container.access.updateRole.execute(roleCode, payload);
      setState((current) => ({
        ...current,
        roles: current.roles.map((role) => (
          role.code === updated.code
            ? { code: updated.code, name: updated.name, description: updated.description, active: updated.active }
            : role
        )),
        isMutating: false,
      }));
      return updated;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, []);

  const updateRolePermissions = useCallback(async (roleCode: string, permissionCodes: string[]) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const updated = await container.access.updateRolePermissions.execute(roleCode, permissionCodes);
      setState((current) => ({ ...current, isMutating: false }));
      return updated;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, []);

  return {
    roles: state.roles,
    permissions: state.permissions,
    selectedRole: state.selectedRole,
    isLoading: state.isLoading,
    isLoadingPermissions: state.isLoadingPermissions,
    isLoadingDetail: state.isLoadingDetail,
    isMutating: state.isMutating,
    error: state.error,
    permissionsError: state.permissionsError,
    capabilities,
    reload: () => loadRoles(),
    selectRole,
    createRole,
    updateRole,
    updateRolePermissions,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
