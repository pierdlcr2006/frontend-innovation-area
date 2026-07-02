export type UserProfile = 'admin' | 'participant';

export const ROLE_CODES = {
  admin: ['ADMIN', 'SUPER_ADMIN', 'INNOVATION_ADMIN'],
} as const;

export const USER_MANAGEMENT_PERMISSIONS = {
  read: 'USER_READ',
  create: 'USER_CREATE',
  update: 'USER_UPDATE',
  disable: 'USER_DISABLE',
  readRoles: 'ROLE_READ',
  assignRole: 'ROLE_ASSIGN',
} as const;

export const USER_IMPORT_PERMISSIONS = {
  template: 'USER_IMPORT_TEMPLATE',
  read: 'USER_IMPORT_READ',
  validate: 'USER_IMPORT_VALIDATE',
  confirm: 'USER_IMPORT_CONFIRM',
} as const;

const ADMIN_ROLES = new Set<string>(ROLE_CODES.admin);

export function getUserProfile(roles: string[] = []): UserProfile {
  return roles.some((role) => ADMIN_ROLES.has(role.toUpperCase())) ? 'admin' : 'participant';
}

export function isAdminRole(roles: string[] = []): boolean {
  return getUserProfile(roles) === 'admin';
}
