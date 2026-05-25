export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'DISABLED' | 'PENDING';
export type UserType = 'STUDENT' | 'TEACHER' | 'ADMIN' | 'STAFF' | 'COORDINATOR';
export type UserProvider = 'LOCAL' | 'GOOGLE';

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

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type SearchUsersParams = {
  search?: string;
  userType?: string;
  status?: string;
  roleCode?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  institutionalEmail: string;
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
  campusCode?: string;
  careerCode?: string;
  areaCode?: string;
  userType: UserType;
  status?: UserStatus;
  provider?: UserProvider;
};

export type UpdateUserPayload = Omit<CreateUserPayload, 'institutionalEmail' | 'status' | 'provider'>;

export type AdminUserFormValues = CreateUserPayload & {
  roleCodes: string[];
};
