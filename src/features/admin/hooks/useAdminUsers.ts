import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { USER_MANAGEMENT_PERMISSIONS } from '../../../lib/roles';
import { useAuthStore } from '../../../store/useAuthStore';
import * as usersApi from '../api/usersApi';
import type { AccessRoleSummary, CreateUserPayload, PageResponse, SearchUsersParams, UpdateUserPayload, UserDetail, UserStatus, UserSummary } from '../types';

type UsersState = {
  page: PageResponse<UserSummary> | null;
  selectedUser: UserDetail | null;
  roles: AccessRoleSummary[];
  isLoading: boolean;
  isLoadingRoles: boolean;
  isMutating: boolean;
  error: string | null;
  rolesError: string | null;
};

const emptyPage: PageResponse<UserSummary> = {
  content: [],
  page: 0,
  size: 5,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useAdminUsers(filters: SearchUsersParams) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const permissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const deferredSearch = useDeferredValue(filters.search ?? '');
  const [state, setState] = useState<UsersState>({
    page: null,
    selectedUser: null,
    roles: [],
    isLoading: true,
    isLoadingRoles: false,
    isMutating: false,
    error: null,
    rolesError: null,
  });

  const query = useMemo<SearchUsersParams>(() => ({
    ...filters,
    search: deferredSearch,
    size: filters.size ?? 5,
    sort: filters.sort ?? 'lastName,asc',
  }), [deferredSearch, filters]);

  const capabilities = useMemo(() => {
    const grants = new Set(permissions);
    return {
      canRead: grants.has(USER_MANAGEMENT_PERMISSIONS.read),
      canCreate: grants.has(USER_MANAGEMENT_PERMISSIONS.create),
      canUpdate: grants.has(USER_MANAGEMENT_PERMISSIONS.update),
      canDisable: grants.has(USER_MANAGEMENT_PERMISSIONS.disable),
      canReadRoles: grants.has(USER_MANAGEMENT_PERMISSIONS.readRoles),
      canAssignRole: grants.has(USER_MANAGEMENT_PERMISSIONS.assignRole),
    };
  }, [permissions]);

  const loadUsers = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, page: emptyPage, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return usersApi.searchUsers(accessToken, query, signal)
      .then((page) => setState((current) => ({ ...current, page, isLoading: false })))
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, page: emptyPage, isLoading: false, error: getErrorMessage(error) }));
      });
  }, [accessToken, query]);

  useEffect(() => {
    const controller = new AbortController();
    void loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers]);

  const loadRoles = useCallback((signal?: AbortSignal) => {
    if (!accessToken || !capabilities.canReadRoles) {
      setState((current) => ({ ...current, roles: [], isLoadingRoles: false, rolesError: null }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoadingRoles: true, rolesError: null }));

    return usersApi.listAccessRoles(accessToken, signal)
      .then((roles) => setState((current) => ({ ...current, roles, isLoadingRoles: false })))
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, roles: [], isLoadingRoles: false, rolesError: getErrorMessage(error) }));
      });
  }, [accessToken, capabilities.canReadRoles]);

  useEffect(() => {
    const controller = new AbortController();
    void loadRoles(controller.signal);
    return () => controller.abort();
  }, [loadRoles]);

  const runMutation = useCallback(async (task: () => Promise<UserDetail>) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const user = await task();
      setState((current) => ({ ...current, selectedUser: user, isMutating: false }));
      await loadUsers();
      return user;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [loadUsers]);

  const selectUser = useCallback(async (userId: string) => {
    if (!accessToken) return null;
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const user = await usersApi.getUserById(accessToken, userId);
      setState((current) => ({ ...current, selectedUser: user, isMutating: false }));
      return user;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      return null;
    }
  }, [accessToken]);

  const syncRoles = useCallback(async (userId: string, currentRoleCodes: string[], nextRoleCodes: string[]) => {
    if (!accessToken) return null;

    const current = new Set(currentRoleCodes);
    const next = new Set(nextRoleCodes);
    const toAssign = [...next].filter((roleCode) => !current.has(roleCode));
    const toRemove = [...current].filter((roleCode) => !next.has(roleCode));

    if (!toAssign.length && !toRemove.length) return state.selectedUser;

    setState((currentState) => ({ ...currentState, isMutating: true, error: null }));
    try {
      let updatedUser: UserDetail | null = null;

      for (const roleCode of toRemove) {
        updatedUser = await usersApi.removeUserRole(accessToken, userId, roleCode);
      }

      for (const roleCode of toAssign) {
        updatedUser = await usersApi.assignUserRole(accessToken, userId, roleCode);
      }

      setState((currentState) => ({ ...currentState, selectedUser: updatedUser ?? currentState.selectedUser, isMutating: false }));
      await loadUsers();
      return updatedUser;
    } catch (error) {
      setState((currentState) => ({ ...currentState, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, loadUsers, state.selectedUser]);

  return {
    page: state.page ?? emptyPage,
    selectedUser: state.selectedUser,
    roles: state.roles,
    isLoading: state.isLoading,
    isLoadingRoles: state.isLoadingRoles,
    isMutating: state.isMutating,
    error: state.error,
    rolesError: state.rolesError,
    capabilities,
    reload: () => loadUsers(),
    reloadRoles: () => loadRoles(),
    selectUser,
    clearSelectedUser: () => setState((current) => ({ ...current, selectedUser: null })),
    clearError: () => setState((current) => ({ ...current, error: null })),
    createUser: (payload: CreateUserPayload) => runMutation(() => usersApi.createUser(accessToken!, payload)),
    updateUser: (userId: string, payload: UpdateUserPayload) => runMutation(() => usersApi.updateUser(accessToken!, userId, payload)),
    changeStatus: (userId: string, status: UserStatus) => runMutation(() => usersApi.changeUserStatus(accessToken!, userId, status)),
    assignRole: (userId: string, roleCode: string) => runMutation(() => usersApi.assignUserRole(accessToken!, userId, roleCode)),
    removeRole: (userId: string, roleCode: string) => runMutation(() => usersApi.removeUserRole(accessToken!, userId, roleCode)),
    syncRoles,
  };
}
