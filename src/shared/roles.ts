export type UserProfile = 'admin' | 'teacher' | 'participant';

export const ROLE_CODES = {
  admin: ['ADMIN', 'INNOVATION_ADMIN'],
  teacher: ['TEACHER'],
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
const TEACHER_ROLES = new Set<string>(ROLE_CODES.teacher);

// Precedencia: admin > teacher > participant.
export function getUserProfile(roles: string[] = []): UserProfile {
  const codes = roles.map((role) => role.toUpperCase());
  if (codes.some((role) => ADMIN_ROLES.has(role))) return 'admin';
  if (codes.some((role) => TEACHER_ROLES.has(role))) return 'teacher';
  return 'participant';
}

export function isAdminRole(roles: string[] = []): boolean {
  return getUserProfile(roles) === 'admin';
}

export function isTeacherRole(roles: string[] = []): boolean {
  return getUserProfile(roles) === 'teacher';
}

export type ParticipantScope = 'student' | 'applicant' | 'guest';

export function getParticipantScope(roles: readonly string[]): ParticipantScope {
  const codes = roles.map((role) => role.toUpperCase());
  if (codes.includes('STUDENT')) return 'student';
  if (codes.includes('APPLICANT')) return 'applicant';
  return codes.includes('GUEST') ? 'guest' : 'student';
}

export function isPlatformAdmin(roles: readonly string[]): boolean {
  return roles.some((role) => role.toUpperCase() === 'ADMIN');
}
