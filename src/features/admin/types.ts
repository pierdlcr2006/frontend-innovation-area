// Barrel legado de tipos admin → fuente de verdad en la capa de dominio.
// Solo permanecen aquí los DTOs de transporte (wire) que aún no migran a infraestructura.
export type { PageResponse } from '@shared/pagination';

export type { UserStatus, UserType, UserProvider } from '@domain/value-objects/identity';
export type { TeamStatus, TeamInvitationStatus, TeamInvitationRole } from '@domain/value-objects/collaboration';

export type {
  RoleSummary,
  AccessRoleSummary,
  AccessPermissionSummary,
  AccessRoleDetail,
  UserSummary,
  UserDetail,
} from '@domain/entities/user';

export type {
  AdminProjectSummary,
  AdminProjectMember,
  AdminProjectStage,
  AdminProjectDetail,
  ProjectComment,
  ProjectDocument,
  ProjectEvaluation,
  ProjectTimelineEvent,
  ProjectKpi,
  InnovationLine,
} from '@domain/entities/project';

export type {
  AdminTeamSummary,
  AdminTeamDetail,
  AdminTeamProjectLink,
  TeamInvitation,
  TeamInvitationUser,
  TeamInvitationCandidate,
  TeamMember,
  TeamActivity,
  TeamActivityActor,
} from '@domain/entities/team';

export type {
  SearchUsersParams,
  CreateUserPayload,
  UpdateUserPayload,
  AdminUserFormValues,
  AdminProjectSearchParams,
  CreateProjectPayload,
  UpdateProjectPayload,
  AddMemberPayload,
  ProjectDocumentMetadataPayload,
  CreateInnovationLinePayload,
  AdminTeamSearchParams,
  CreateTeamPayload,
  UpdateTeamPayload,
  InviteTeamMemberPayload,
  BulkInviteTeamMembersPayload,
} from '@domain/repositories/inputs';

// ── DTOs de transporte (wire) — migran a infrastructure en una fase posterior ──
export type ProjectTimelineActorDto = {
  id: string;
  fullName?: string | null;
  institutionalEmail?: string | null;
  userType?: string | null;
  campusCode?: string | null;
  photoUrl?: string | null;
};

export type ProjectTimelineEventDto = {
  id: string;
  type?: string | null;
  description?: string | null;
  actorId?: string | null;
  actor?: ProjectTimelineActorDto | null;
  occurredAt?: string | null;
};
