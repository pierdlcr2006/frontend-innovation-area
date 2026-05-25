import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { USER_MANAGEMENT_PERMISSIONS } from '../../../lib/roles';
import { useAuthStore } from '../../../store/useAuthStore';
import * as usersApi from '../api/usersApi';
import type { CreateUserPayload, PageResponse, SearchUsersParams, UpdateUserPayload, UserDetail, UserStatus, UserSummary } from '../types';

type UsersState = {
  page: PageResponse<UserSummary> | null;
  selectedUser: UserDetail | null;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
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
    isLoading: true,
    isMutating: false,
    error: null,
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

  return {
    page: state.page ?? emptyPage,
    selectedUser: state.selectedUser,
    isLoading: state.isLoading,
    isMutating: state.isMutating,
    error: state.error,
    capabilities,
    reload: () => loadUsers(),
    selectUser,
    clearSelectedUser: () => setState((current) => ({ ...current, selectedUser: null })),
    createUser: (payload: CreateUserPayload) => runMutation(() => usersApi.createUser(accessToken!, payload)),
    updateUser: (userId: string, payload: UpdateUserPayload) => runMutation(() => usersApi.updateUser(accessToken!, userId, payload)),
    changeStatus: (userId: string, status: UserStatus) => runMutation(() => usersApi.changeUserStatus(accessToken!, userId, status)),
    assignRole: (userId: string, roleCode: string) => runMutation(() => usersApi.assignUserRole(accessToken!, userId, roleCode)),
    removeRole: (userId: string, roleCode: string) => runMutation(() => usersApi.removeUserRole(accessToken!, userId, roleCode)),
  };
}
