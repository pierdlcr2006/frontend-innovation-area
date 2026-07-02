import type {
  AccessPermissionSummary,
  AccessRoleDetail,
  AccessRoleSummary,
} from '@domain/entities/user';
import type { IAccessRepository } from '@application/ports/IUserRepository';
import type { CreateRolePayload, UpdateRolePayload } from '@application/dtos';

export class ListAccessRoles {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(signal?: AbortSignal): Promise<AccessRoleSummary[]> {
    return this.repository.listAccessRoles(signal);
  }
}

export class GetAccessRole {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(roleCode: string, signal?: AbortSignal): Promise<AccessRoleDetail> {
    return this.repository.getAccessRole(roleCode, signal);
  }
}

export class ListAccessPermissions {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(signal?: AbortSignal): Promise<AccessPermissionSummary[]> {
    return this.repository.listAccessPermissions(signal);
  }
}

export class UpdateRolePermissions {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(roleCode: string, permissionCodes: string[]): Promise<AccessRoleDetail> {
    return this.repository.updateRolePermissions(roleCode, permissionCodes);
  }
}

export class CreateRole {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(payload: CreateRolePayload): Promise<AccessRoleDetail> {
    return this.repository.createRole(payload);
  }
}

export class UpdateRole {
  private readonly repository: IAccessRepository;
  constructor(repository: IAccessRepository) {
    this.repository = repository;
  }
  execute(roleCode: string, payload: UpdateRolePayload): Promise<AccessRoleDetail> {
    return this.repository.updateRole(roleCode, payload);
  }
}
