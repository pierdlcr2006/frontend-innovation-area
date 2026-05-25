import { apiRequest } from '../../../lib/api';
import type {
  CreateUserPayload,
  PageResponse,
  RoleSummary,
  SearchUsersParams,
  UpdateUserPayload,
  UserDetail,
  UserStatus,
  UserSummary,
} from '../types';

function toQueryString(params: SearchUsersParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function searchUsers(
  accessToken: string,
  params: SearchUsersParams,
  signal?: AbortSignal
): Promise<PageResponse<UserSummary>> {
  return apiRequest<PageResponse<UserSummary>>(`/v1/users${toQueryString(params)}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function getUserById(accessToken: string, userId: string): Promise<UserDetail> {
  return apiRequest<UserDetail>(`/v1/users/${userId}`, {
    method: 'GET',
    accessToken,
  });
}

export function createUser(accessToken: string, payload: CreateUserPayload): Promise<UserDetail> {
  return apiRequest<UserDetail>('/v1/users', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function updateUser(accessToken: string, userId: string, payload: UpdateUserPayload): Promise<UserDetail> {
  return apiRequest<UserDetail>(`/v1/users/${userId}`, {
    method: 'PUT',
    accessToken,
    body: payload,
  });
}

export function changeUserStatus(accessToken: string, userId: string, status: UserStatus): Promise<UserDetail> {
  return apiRequest<UserDetail>(`/v1/users/${userId}/status`, {
    method: 'PATCH',
    accessToken,
    body: { status },
  });
}

export function listUserRoles(accessToken: string, userId: string): Promise<RoleSummary[]> {
  return apiRequest<RoleSummary[]>(`/v1/users/${userId}/roles`, {
    method: 'GET',
    accessToken,
  });
}

export function assignUserRole(accessToken: string, userId: string, roleCode: string): Promise<UserDetail> {
  return apiRequest<UserDetail>(`/v1/users/${userId}/roles`, {
    method: 'POST',
    accessToken,
    body: { roleCode },
  });
}

export function removeUserRole(accessToken: string, userId: string, roleCode: string): Promise<UserDetail> {
  return apiRequest<UserDetail>(`/v1/users/${userId}/roles/${roleCode}`, {
    method: 'DELETE',
    accessToken,
  });
}
