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
  campusCode?: string;
  careerCode?: string;
  areaCode?: string;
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

// ═══════════════════════════════════════════════════════
// INNOVATION PROJECTS TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════

export type AdminProjectSearchParams = {
  search?: string;
  status?: string;
  innovationLineCode?: string;
  campusCode?: string;
  careerCode?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type AdminProjectSummary = {
  id: string;
  name: string;
  description?: string | null;
  executiveSummary?: string | null;
  innovationLineId?: string | null;
  status: string;
  visibility?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminProjectMember = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: string;
  active: boolean;
  joinedAt: string;
};

export type AdminProjectStage = {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  completed: boolean;
  orderIndex: number;
  completedAt?: string | null;
};

export type AdminProjectDetail = AdminProjectSummary & {
  description?: string | null;
  members: AdminProjectMember[];
  stages: AdminProjectStage[];
};

export type ProjectComment = {
  id: string;
  projectId: string;
  content: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

export type ProjectDocument = {
  id: string;
  projectId?: string;
  name?: string;
  fileName: string;
  fileUrl: string;
  fileType?: string;
  contentType: string;
  size: number;
  documentType: string;
  uploadedBy: string;
  uploadedByName?: string;
  uploadedAt: string;
};

export type ProjectDocumentMetadataPayload = {
  fileName: string;
  fileUrl: string;
  contentType: string;
  size: number;
  documentType: string;
};

export type ProjectEvaluation = {
  id: string;
  projectId: string;
  score: number;
  feedback: string;
  evaluatedBy: string;
  evaluatedByName: string;
  evaluatedAt: string;
};

export type ProjectTimelineEvent = {
  id: string;
  projectId: string;
  eventType: string;
  eventDescription: string;
  metadata?: string | null;
  triggeredBy: string;
  triggeredByName: string;
  createdAt: string;
};

export type ProjectKpi = {
  id: string;
  projectId: string;
  name: string;
  targetValue: number;
  currentValue: number;
  recordedBy: string;
  recordedByName: string;
  recordedAt: string;
};

export type CreateProjectPayload = {
  name: string;
  description: string;
  executiveSummary?: string;
  innovationLineCode: string;
  campusCode: string;
  careerCode: string;
  startDate: string;
  endDate: string;
  visibility?: string;
  tags?: string[];
};

export type UpdateProjectPayload = CreateProjectPayload;

export type AddMemberPayload = {
  fullName: string;
  email: string;
  role: string;
};

export type InnovationLine = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  active: boolean;
};

export type CreateInnovationLinePayload = {
  code: string;
  name: string;
  description: string;
};

export type TeamStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'DELETED' | string;

export type AdminTeamSearchParams = {
  search?: string;
  campusCode?: string;
  status?: string;
  memberId?: string;
  projectId?: string;
  tag?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type AdminTeamSummary = {
  id: string;
  name: string;
  description?: string | null;
  campusCode?: string | null;
  status?: TeamStatus | null;
  projectId?: string | null;
  project?: AdminProjectSummary | null;
  projects?: AdminProjectSummary[];
  version?: number | null;
  tags?: string[];
  memberCount?: number | null;
  createdBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type AdminTeamDetail = AdminTeamSummary;

export type AdminTeamProjectLink = {
  id: string;
  projectId: string;
  linkedBy?: string | null;
  linkedAt?: string | null;
  active: boolean;
  unlinkedAt?: string | null;
};

export type TeamInvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED' | string;
export type TeamInvitationRole = 'OWNER' | 'CO_OWNER' | 'MEMBER' | 'MENTOR' | 'REVIEWER' | 'OBSERVER' | string;

export type TeamInvitation = {
  id: string;
  invitedUserId: string;
  invitedBy?: string | null;
  invitedUser?: TeamInvitationUser | null;
  invitedByUser?: TeamInvitationUser | null;
  role: TeamInvitationRole;
  status: TeamInvitationStatus;
  message?: string | null;
  expiresAt?: string | null;
  respondedAt?: string | null;
  createdAt?: string | null;
};

export type TeamInvitationUser = {
  id: string;
  fullName: string;
  institutionalEmail: string;
  userType: string;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  photoUrl?: string | null;
};

export type TeamInvitationCandidate = TeamInvitationUser & {
  alreadyInvited?: boolean;
  invited?: boolean;
  invitationId?: string | null;
  invitationStatus?: TeamInvitationStatus | null;
  invitationRole?: TeamInvitationRole | null;
  invitation?: TeamInvitation | null;
};

export type TeamMember = {
  id: string;
  userId?: string;
  user: TeamInvitationUser;
  role: TeamInvitationRole;
  active: boolean;
  joinedAt?: string | null;
  removedAt?: string | null;
};

export type InviteTeamMemberPayload = {
  invitedUserId: string;
  role?: TeamInvitationRole;
  message?: string;
  expiresInDays?: number;
};

export type BulkInviteTeamMembersPayload = {
  members: Array<{
    userId: string;
    role: TeamInvitationRole;
  }>;
  message?: string;
  expiresInDays?: number;
};

export type CreateTeamPayload = {
  name: string;
  description: string;
  campusCode: string;
  tags: string[];
};

export type UpdateTeamPayload = CreateTeamPayload;

export type TeamActivityActor = {
  id: string;
  fullName: string;
  institutionalEmail: string;
  userType: string;
  campusCode: string;
  photoUrl?: string | null;
};

export type TeamActivity = {
  id: string;
  actor: TeamActivityActor;
  type: string;
  description: string;
  occurredAt: string;
};
