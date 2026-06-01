import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type {
  AccessPermissionSummary,
  AccessRoleDetail,
  AccessRoleSummary,
} from '@domain/entities/user';
import type { IAccessRepository } from '@domain/repositories/IUserRepository';

export class HttpAccessRepository implements IAccessRepository {
  listAccessRoles(signal?: AbortSignal): Promise<AccessRoleSummary[]> {
    return apiRequest<AccessRoleSummary[]>('/v1/access/roles', {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getAccessRole(roleCode: string, signal?: AbortSignal): Promise<AccessRoleDetail> {
    return apiRequest<AccessRoleDetail>(`/v1/access/roles/${roleCode}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  listAccessPermissions(signal?: AbortSignal): Promise<AccessPermissionSummary[]> {
    return apiRequest<AccessPermissionSummary[]>('/v1/access/permissions', {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  updateRolePermissions(roleCode: string, permissionCodes: string[]): Promise<AccessRoleDetail> {
    return apiRequest<AccessRoleDetail>(`/v1/access/roles/${roleCode}/permissions`, {
      method: 'PUT',
      accessToken: getAccessToken(),
      body: { permissions: permissionCodes },
    });
  }
}
