import type { UserStatus, UserType, UserProvider } from '../value-objects/identity';

// Identidad de sesión (usuario autenticado).
export type CurrentUser = {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
};

export type RoleSummary = {
  code: string;
  name: string;
  permissions: string[];
};

export type AccessRoleSummary = {
  code: string;
  name: string;
  description?: string | null;
  active: boolean;
};

export type AccessPermissionSummary = {
  code: string;
  module: string;
  description: string;
};

export type AccessRoleDetail = AccessRoleSummary & {
  permissions: AccessPermissionSummary[];
};

export type UserSummary = {
  id: string;
  fullName: string;
  institutionalEmail: string;
  campusCode?: string | null;
  userType: UserType;
  status: UserStatus;
  roles: string[];
};

export type UserDetail = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  institutionalEmail: string;
  personalEmail?: string | null;
  phone?: string | null;
  photoUrl?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  userType: UserType;
  status: UserStatus;
  provider: UserProvider;
  roles: RoleSummary[];
  permissions: string[];
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string | null;
};

// Perfil del usuario (vista de cuenta propia).
export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  institutionalEmail: string;
  personalEmail: string | null;
  phone: string | null;
  photoUrl: string | null;
  campusCode: string | null;
  careerCode: string | null;
  areaCode: string | null;
  userType: UserType;
  status: 'ACTIVE' | 'DISABLED';
};

// Perfil público de otro usuario (sin datos sensibles).
export type PublicUserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  photoUrl?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  userType?: string | null;
};
