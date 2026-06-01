import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import {
  MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK,
  MOCK_ADMIN_ROLES_FALLBACK,
  MOCK_ADMIN_USERS_FALLBACK,
} from '@presentation/mocks/mockData';
import { container } from '@infrastructure/di/container';
import type { AccessRoleSummary, UserStatus, UserSummary } from '@domain';

type DashboardState = {
  users: UserSummary[];
  roles: AccessRoleSummary[];
  rolePermissionsCount: Record<string, number>;
  isLoading: boolean;
  usingMockData: boolean;
};

const DEFAULT_ROLE_PERMISSIONS = 12;

/**
 * Use-case hook del dashboard admin: carga usuarios + roles + conteo de
 * permisos (con fallback a datos mock) y orquesta el cambio de estado de
 * usuario. La página sólo compone presentación y estado de UI (tabs/búsqueda).
 */
export function useAdminDashboard() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<DashboardState>({
    users: [],
    roles: [],
    rolePermissionsCount: {},
    isLoading: true,
    usingMockData: false,
  });
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const loadDashboardData = useCallback(
    async (signal?: AbortSignal) => {
      if (!accessToken) {
        setState({
          users: MOCK_ADMIN_USERS_FALLBACK,
          roles: MOCK_ADMIN_ROLES_FALLBACK,
          rolePermissionsCount: MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK,
          isLoading: false,
          usingMockData: true,
        });
        return;
      }

      setState((current) => ({ ...current, isLoading: true }));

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
          usingMockData: false,
        });
      } catch (error) {
        console.warn('Could not load backend data. Falling back to local demonstration data.', error);
        if (signal?.aborted) return;
        setState({
          users: MOCK_ADMIN_USERS_FALLBACK,
          roles: MOCK_ADMIN_ROLES_FALLBACK,
          rolePermissionsCount: MOCK_ADMIN_ROLE_PERMISSIONS_COUNT_FALLBACK,
          isLoading: false,
          usingMockData: true,
        });
      }
    },
    [accessToken],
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
        if (state.usingMockData) {
          await new Promise((resolve) => window.setTimeout(resolve, 600));
          setState((current) => ({
            ...current,
            users: current.users.map((user) => (user.id === userId ? { ...user, status: nextStatus } : user)),
          }));
        } else {
          await container.users.changeStatus.execute(userId, nextStatus);
          await loadDashboardData();
        }
      } catch (error) {
        console.error('Error changing status:', error);
      } finally {
        setIsUpdating(null);
      }
    },
    [accessToken, state.usingMockData, loadDashboardData],
  );

  return {
    users: state.users,
    roles: state.roles,
    rolePermissionsCount: state.rolePermissionsCount,
    isLoading: state.isLoading,
    usingMockData: state.usingMockData,
    isUpdating,
    reload: () => loadDashboardData(),
    changeStatus,
  };
}
