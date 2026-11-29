import type { TeamStatus, TeamInvitationStatus, TeamInvitationRole } from '../value-objects/collaboration';
import type { AdminProjectSummary } from './project';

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

export type AdminTeamDetail = AdminTeamSummary & {
  // El detalle del equipo incluye sus invitaciones (permite al invitado ubicar la suya).
  invitations?: TeamInvitation[];
};

export type AdminTeamProjectLink = {
  id: string;
  projectId: string;
  linkedBy?: string | null;
  linkedAt?: string | null;
  active: boolean;
  unlinkedAt?: string | null;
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
  targetUserId?: string | null;
  type: string;
  description: string;
  occurredAt: string;
};

// Estudiante sugerido para agrupar en un equipo (ordenado por afinidad).
export type TeamGroupingCandidate = {
  userId: string;
  fullName: string;
  institutionalEmail?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  photoUrl?: string | null;
  affinityScore: number;
};

export type BulkTeamInvitationResult = {
  teamId: string;
  created: Array<{ userId: string; invitationId: string; role: TeamInvitationRole; status: TeamInvitationStatus }>;
  skipped: Array<{ userId: string | null; reason: string }>;
};
