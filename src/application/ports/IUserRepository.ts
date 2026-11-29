import type { PageResponse } from '@shared/pagination';
import type {
  AccessPermissionSummary,
  AccessRoleDetail,
  AccessRoleSummary,
  RoleSummary,
  UserDetail,
  UserSummary,
  PublicUserProfile,
} from '@domain/entities/user';
import type { UserStatus } from '@domain/value-objects/identity';
import type { CreateRolePayload, CreateUserPayload, SearchUsersParams, UpdateRolePayload, UpdateUserPayload } from '@application/dtos';

export interface IUserRepository {
  searchUsers(params: SearchUsersParams, signal?: AbortSignal): Promise<PageResponse<UserSummary>>;
  getUserById(userId: string): Promise<UserDetail>;
  // Perfil público de otro miembro (S-13).
  getPublicProfile(userId: string, signal?: AbortSignal): Promise<PublicUserProfile>;
  createUser(payload: CreateUserPayload): Promise<UserDetail>;
  updateUser(userId: string, payload: UpdateUserPayload): Promise<UserDetail>;
  changeUserStatus(userId: string, status: UserStatus): Promise<UserDetail>;
  listUserRoles(userId: string): Promise<RoleSummary[]>;
  assignUserRole(userId: string, roleCode: string): Promise<UserDetail>;
  removeUserRole(userId: string, roleCode: string): Promise<UserDetail>;
}

export interface IAccessRepository {
  listAccessRoles(signal?: AbortSignal): Promise<AccessRoleSummary[]>;
  getAccessRole(roleCode: string, signal?: AbortSignal): Promise<AccessRoleDetail>;
  listAccessPermissions(signal?: AbortSignal): Promise<AccessPermissionSummary[]>;
  updateRolePermissions(roleCode: string, permissionCodes: string[]): Promise<AccessRoleDetail>;
  createRole(payload: CreateRolePayload): Promise<AccessRoleDetail>;
  updateRole(roleCode: string, payload: UpdateRolePayload): Promise<AccessRoleDetail>;
}
