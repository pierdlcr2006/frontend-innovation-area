import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { PageResponse } from '@shared/pagination';
import type { PublicUserProfile, RoleSummary, UserDetail, UserSummary } from '@domain/entities/user';
import type { IUserRepository } from '@application/ports/IUserRepository';
import type { CreateUserPayload, SearchUsersParams, UpdateUserPayload } from '@application/dtos';
import type { UserStatus } from '@domain/value-objects/identity';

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

export class HttpUserRepository implements IUserRepository {
  searchUsers(params: SearchUsersParams, signal?: AbortSignal): Promise<PageResponse<UserSummary>> {
    return apiRequest<PageResponse<UserSummary>>(`/v1/users${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getPublicProfile(userId: string, signal?: AbortSignal): Promise<PublicUserProfile> {
    return apiRequest<PublicUserProfile>(`/v1/users/${userId}/profile`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  getUserById(userId: string): Promise<UserDetail> {
    return apiRequest<UserDetail>(`/v1/users/${userId}`, {
      method: 'GET',
      accessToken: getAccessToken(),
    });
  }

  createUser(payload: CreateUserPayload): Promise<UserDetail> {
    return apiRequest<UserDetail>('/v1/users', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  updateUser(userId: string, payload: UpdateUserPayload): Promise<UserDetail> {
    return apiRequest<UserDetail>(`/v1/users/${userId}`, {
      method: 'PUT',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  changeUserStatus(userId: string, status: UserStatus): Promise<UserDetail> {
    return apiRequest<UserDetail>(`/v1/users/${userId}/status`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { status },
    });
  }

  listUserRoles(userId: string): Promise<RoleSummary[]> {
    return apiRequest<RoleSummary[]>(`/v1/users/${userId}/roles`, {
      method: 'GET',
      accessToken: getAccessToken(),
    });
  }

  assignUserRole(userId: string, roleCode: string): Promise<UserDetail> {
    return apiRequest<UserDetail>(`/v1/users/${userId}/roles`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: { roleCode },
    });
  }

  removeUserRole(userId: string, roleCode: string): Promise<UserDetail> {
    return apiRequest<UserDetail>(`/v1/users/${userId}/roles/${roleCode}`, {
      method: 'DELETE',
      accessToken: getAccessToken(),
    });
  }
}
