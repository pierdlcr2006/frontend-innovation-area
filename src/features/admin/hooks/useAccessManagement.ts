import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { USER_MANAGEMENT_PERMISSIONS } from '../../../lib/roles';
import { useAuthStore } from '../../../store/useAuthStore';
import * as usersApi from '../api/usersApi';
import type { AccessPermissionSummary, AccessRoleDetail, AccessRoleSummary } from '../types';

type AccessState = {
  roles: AccessRoleSummary[];
  permissions: AccessPermissionSummary[];
  selectedRole: AccessRoleDetail | null;
  selectedPermissionCodes: string[];
  isLoading: boolean;
  isLoadingRole: boolean;
  isSaving: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useAccessManagement() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const permissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const [state, setState] = useState<AccessState>({
    roles: [],
    permissions: [],
    selectedRole: null,
    selectedPermissionCodes: [],
    isLoading: true,
    isLoadingRole: false,
    isSaving: false,
    error: null,
  });

  const capabilities = useMemo(() => {
    const grants = new Set(permissions);
    return {
      canReadRoles: grants.has(USER_MANAGEMENT_PERMISSIONS.readRoles),
      canAssignRole: grants.has(USER_MANAGEMENT_PERMISSIONS.assignRole),
    };
  }, [permissions]);

  const selectRole = useCallback((roleCode: string, signal?: AbortSignal) => {
    if (!accessToken || !capabilities.canReadRoles) return Promise.resolve(null);

    setState((current) => ({ ...current, isLoadingRole: true, error: null }));

    return usersApi.getAccessRole(accessToken, roleCode, signal)
      .then((role) => {
        setState((current) => ({
          ...current,
          selectedRole: role,
          selectedPermissionCodes: role.permissions.map((permission) => permission.code),
          isLoadingRole: false,
        }));
        return role;
      })
      .catch((error) => {
        if (signal?.aborted) return null;
        setState((current) => ({ ...current, selectedRole: null, selectedPermissionCodes: [], isLoadingRole: false, error: getErrorMessage(error) }));
        return null;
      });
  }, [accessToken, capabilities.canReadRoles]);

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
      usersApi.listAccessRoles(accessToken, signal),
      usersApi.listAccessPermissions(accessToken, signal),
    ])
      .then(([roles, availablePermissions]) => {
        setState((current) => ({ ...current, roles, permissions: availablePermissions, isLoading: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, roles: [], permissions: [], selectedRole: null, selectedPermissionCodes: [], isLoading: false, error: getErrorMessage(error) }));
      });
  }, [accessToken, capabilities.canReadRoles]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAccessCatalog(controller.signal);
    return () => controller.abort();
  }, [loadAccessCatalog]);

  const togglePermission = useCallback((permissionCode: string) => {
    setState((current) => {
      const selected = new Set(current.selectedPermissionCodes);
      if (selected.has(permissionCode)) {
        selected.delete(permissionCode);
      } else {
        selected.add(permissionCode);
      }

      return { ...current, selectedPermissionCodes: [...selected].sort() };
    });
  }, []);

  const saveSelectedRole = useCallback(async () => {
    if (!accessToken || !state.selectedRole) return null;

    setState((current) => ({ ...current, isSaving: true, error: null }));
    try {
      const role = await usersApi.updateRolePermissions(accessToken, state.selectedRole.code, state.selectedPermissionCodes);
      setState((current) => ({
        ...current,
        selectedRole: role,
        selectedPermissionCodes: role.permissions.map((permission) => permission.code),
        isSaving: false,
      }));
      return role;
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, state.selectedPermissionCodes, state.selectedRole]);

  const reload = useCallback(() => loadAccessCatalog(), [loadAccessCatalog]);
  const selectRoleByCode = useCallback((roleCode: string) => selectRole(roleCode), [selectRole]);

  return {
    ...state,
    capabilities,
    reload,
    selectRole: selectRoleByCode,
    togglePermission,
    saveSelectedRole,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
