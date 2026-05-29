import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { USER_MANAGEMENT_PERMISSIONS } from '../../../lib/roles';
import { useAuthStore } from '../../../store/useAuthStore';
import * as usersApi from '../api/usersApi';
import type { AccessPermissionSummary, AccessRoleSummary } from '../types';

type AccessState = {
  roles: AccessRoleSummary[];
  permissions: AccessPermissionSummary[];
  rolePermissions: Record<string, string[]>;
  originalRolePermissions: Record<string, string[]>;
  isLoading: boolean;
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
    rolePermissions: {},
    originalRolePermissions: {},
    isLoading: true,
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
      .then(async ([roles, availablePermissions]) => {
        const activeRoles = roles.filter((role) => role.active);
        
        // Fetch detailed permissions for all active roles in parallel
        const roleDetails = await Promise.all(
          activeRoles.map((role) => usersApi.getAccessRole(accessToken, role.code, signal))
        );

        const initialRolePermissions: Record<string, string[]> = {};
        const initialOriginalRolePermissions: Record<string, string[]> = {};

        roleDetails.forEach((detail) => {
          if (detail) {
            const sortedCodes = detail.permissions.map((p) => p.code).sort();
            initialRolePermissions[detail.code] = sortedCodes;
            initialOriginalRolePermissions[detail.code] = [...sortedCodes];
          }
        });

        setState((current) => ({
          ...current,
          roles,
          permissions: availablePermissions,
          rolePermissions: initialRolePermissions,
          originalRolePermissions: initialOriginalRolePermissions,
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
          originalRolePermissions: {},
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

  const toggleRolePermission = useCallback((roleCode: string, permissionCode: string) => {
    setState((current) => {
      const currentCodes = current.rolePermissions[roleCode] ?? [];
      const updated = currentCodes.includes(permissionCode)
        ? currentCodes.filter((code) => code !== permissionCode)
        : [...currentCodes, permissionCode];
      return {
        ...current,
        rolePermissions: {
          ...current.rolePermissions,
          [roleCode]: updated.sort(),
        },
      };
    });
  }, []);

  const saveAllPermissions = useCallback(async () => {
    if (!accessToken) return null;

    setState((current) => ({ ...current, isSaving: true, error: null }));
    try {
      // Find roles that have changes
      const changedRoles = Object.keys(state.rolePermissions).filter((roleCode) => {
        const currentCodes = state.rolePermissions[roleCode] ?? [];
        const originalCodes = state.originalRolePermissions[roleCode] ?? [];
        return (
          currentCodes.length !== originalCodes.length ||
          currentCodes.some((val, i) => val !== originalCodes[i])
        );
      });

      if (changedRoles.length === 0) {
        setState((current) => ({ ...current, isSaving: false }));
        return [];
      }

      // Save each changed role in parallel
      const updatedRoles = await Promise.all(
        changedRoles.map((roleCode) =>
          usersApi.updateRolePermissions(accessToken, roleCode, state.rolePermissions[roleCode] ?? [])
        )
      );

      setState((current) => {
        const nextOriginal = { ...current.originalRolePermissions };
        const nextCurrent = { ...current.rolePermissions };

        updatedRoles.forEach((detail) => {
          if (detail) {
            const sortedCodes = detail.permissions.map((p) => p.code).sort();
            nextOriginal[detail.code] = sortedCodes;
            nextCurrent[detail.code] = [...sortedCodes];
          }
        });

        return {
          ...current,
          originalRolePermissions: nextOriginal,
          rolePermissions: nextCurrent,
          isSaving: false,
        };
      });

      return updatedRoles;
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, state.rolePermissions, state.originalRolePermissions]);

  const hasUnsavedChanges = useMemo(() => {
    return Object.keys(state.rolePermissions).some((roleCode) => {
      const currentCodes = state.rolePermissions[roleCode] ?? [];
      const originalCodes = state.originalRolePermissions[roleCode] ?? [];
      return (
        currentCodes.length !== originalCodes.length ||
        currentCodes.some((val, i) => val !== originalCodes[i])
      );
    });
  }, [state.rolePermissions, state.originalRolePermissions]);

  const reload = useCallback(() => loadAccessCatalog(), [loadAccessCatalog]);

  return {
    ...state,
    capabilities,
    reload,
    toggleRolePermission,
    saveAllPermissions,
    hasUnsavedChanges,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
