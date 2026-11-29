import type { PublicUserProfile } from '@domain/entities/user';
import type { PageResponse } from '@shared/pagination';
import type { RoleSummary, UserDetail, UserSummary } from '@domain/entities/user';
import type { IUserRepository } from '@application/ports/IUserRepository';
import type { CreateUserPayload, SearchUsersParams, UpdateUserPayload } from '@application/dtos';
import type { UserStatus } from '@domain/value-objects/identity';

export class SearchUsers {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(params: SearchUsersParams, signal?: AbortSignal): Promise<PageResponse<UserSummary>> {
    return this.repository.searchUsers(params, signal);
  }
}

export class GetUserDetail {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string): Promise<UserDetail> {
    return this.repository.getUserById(userId);
  }
}

export class CreateUser {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(payload: CreateUserPayload): Promise<UserDetail> {
    return this.repository.createUser(payload);
  }
}

export class UpdateUser {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string, payload: UpdateUserPayload): Promise<UserDetail> {
    return this.repository.updateUser(userId, payload);
  }
}

export class ChangeUserStatus {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string, status: UserStatus): Promise<UserDetail> {
    return this.repository.changeUserStatus(userId, status);
  }
}

export class AssignUserRole {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string, roleCode: string): Promise<UserDetail> {
    return this.repository.assignUserRole(userId, roleCode);
  }
}

export class RemoveUserRole {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string, roleCode: string): Promise<UserDetail> {
    return this.repository.removeUserRole(userId, roleCode);
  }
}

export class ListUserRoles {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  execute(userId: string): Promise<RoleSummary[]> {
    return this.repository.listUserRoles(userId);
  }
}

/**
 * Caso de uso de orquestación: sincroniza los roles de un usuario calculando el
 * diff entre el set actual y el deseado, aplicando altas y bajas.
 */
export class SyncUserRoles {
  private readonly repository: IUserRepository;
  constructor(repository: IUserRepository) {
    this.repository = repository;
  }
  async execute(userId: string, currentRoleCodes: string[], nextRoleCodes: string[]): Promise<UserDetail | null> {
    const current = new Set(currentRoleCodes);
    const next = new Set(nextRoleCodes);
    const toAssign = [...next].filter((roleCode) => !current.has(roleCode));
    const toRemove = [...current].filter((roleCode) => !next.has(roleCode));

    let updatedUser: UserDetail | null = null;
    for (const roleCode of toRemove) {
      updatedUser = await this.repository.removeUserRole(userId, roleCode);
    }
    for (const roleCode of toAssign) {
      updatedUser = await this.repository.assignUserRole(userId, roleCode);
    }
    return updatedUser;
  }
}

export class GetPublicUserProfile {
  private readonly repo: IUserRepository;
  constructor(repo: IUserRepository) { this.repo = repo; }
  execute(userId: string, signal?: AbortSignal): Promise<PublicUserProfile> {
    return this.repo.getPublicProfile(userId, signal);
  }
}
