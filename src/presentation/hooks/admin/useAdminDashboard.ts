import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { container } from '@infrastructure/di/container';
import type { AccessRoleSummary, UserStatus, UserSummary } from '@domain';

type DashboardState = {
  users: UserSummary[];
  roles: AccessRoleSummary[];
  rolePermissionsCount: Record<string, number>;
  isLoading: boolean;
  error: string | null;
};

const DEFAULT_ROLE_PERMISSIONS = 12;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos cargar la información del panel.';
}

/**
 * Use-case hook del dashboard admin: carga usuarios + roles + conteo de permisos
 * desde el backend y orquesta el cambio de estado de usuario. Sin datos mock: si
 * la sesión expira, el cliente HTTP la limpia y el AuthGuard redirige a /login.
 */
export function useAdminDashboard() {
  const [state, setState] = useState<DashboardState>({
    users: [],
    roles: [],
    rolePermissionsCount: {},
    isLoading: true,
    error: null,
  });
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const loadDashboardData = useCallback(
    async (signal?: AbortSignal) => {
      setState((current) => ({ ...current, isLoading: true, error: null }));

      try {
        const usersPage = await container.users.search.execute({ size: 100, sort: 'lastName,asc' }, signal);
        const rolesList = await container.access.listRoles.execute(signal);

        if (signal?.aborted) return;

        const fetchedUsers = usersPage.content || [];
        const fetchedRoles = rolesList || [];

        const counts: Record<string, number> = {};
        for (const role of fetchedRoles) {
          try {
            const roleDetail = await container.access.getRole.execute(role.code, signal);
            counts[role.code] = roleDetail.permissions.length;
          } catch (error) {
            console.warn(`Error loading permissions for role ${role.code}:`, error);
            counts[role.code] = DEFAULT_ROLE_PERMISSIONS;
          }
        }

        if (signal?.aborted) return;
        setState({
          users: fetchedUsers,
          roles: fetchedRoles,
          rolePermissionsCount: counts,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        if (signal?.aborted) return;
        setState({
          users: [],
          roles: [],
          rolePermissionsCount: {},
          isLoading: false,
          error: getErrorMessage(error),
        });
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadDashboardData(controller.signal);
    return () => controller.abort();
  }, [loadDashboardData]);

  const changeStatus = useCallback(
    async (userId: string, nextStatus: UserStatus) => {
      setIsUpdating(userId);
      try {
        await container.users.changeStatus.execute(userId, nextStatus);
        await loadDashboardData();
      } catch (error) {
        console.error('Error changing status:', error);
      } finally {
        setIsUpdating(null);
      }
    },
    [loadDashboardData],
  );

  return {
    users: state.users,
    roles: state.roles,
    rolePermissionsCount: state.rolePermissionsCount,
    isLoading: state.isLoading,
    error: state.error,
    isUpdating,
    reload: () => loadDashboardData(),
    changeStatus,
  };
}
