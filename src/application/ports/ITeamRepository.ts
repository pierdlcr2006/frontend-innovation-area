import type { BulkTeamInvitationResult } from '@domain';
import type { PageResponse } from '@shared/pagination';
import type {
  AdminTeamDetail,
  AdminTeamProjectLink,
  AdminTeamSummary,
  TeamActivity,
  TeamGroupingCandidate,
  TeamInvitation,
  TeamInvitationCandidate,
  TeamMember,
} from '@domain/entities/team';
import type {
  AdminTeamSearchParams,
  BulkInviteTeamMembersPayload,
  GroupingSuggestionParams,
  TeamTimelineParams,
  CreateTeamPayload,
  SearchUsersParams,
  UpdateTeamPayload,
} from '@application/dtos';

export interface ITeamRepository {
  searchTeams(params: AdminTeamSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>>;
  getTeamById(teamId: string, signal?: AbortSignal): Promise<AdminTeamDetail>;
  createTeam(payload: CreateTeamPayload): Promise<AdminTeamDetail>;
  updateTeam(teamId: string, payload: UpdateTeamPayload): Promise<AdminTeamDetail>;
  deleteTeam(teamId: string): Promise<void>;
  listTeamProjects(teamId: string, signal?: AbortSignal): Promise<AdminTeamProjectLink[]>;
  linkTeamProject(teamId: string, projectId: string): Promise<AdminTeamDetail>;
  unlinkTeamProject(teamId: string, projectId: string): Promise<AdminTeamDetail>;
  listTeamInvitations(teamId: string, signal?: AbortSignal): Promise<TeamInvitation[]>;
  searchInvitationCandidates(
    teamId: string,
    params: SearchUsersParams,
    signal?: AbortSignal,
  ): Promise<PageResponse<TeamInvitationCandidate>>;
  listTeamMembers(teamId: string, signal?: AbortSignal): Promise<TeamMember[]>;
  updateTeamMemberRole(teamId: string, userId: string, role: string): Promise<TeamMember>;
  removeTeamMember(teamId: string, userId: string): Promise<void>;
  inviteTeamMembersBulk(teamId: string, payload: BulkInviteTeamMembersPayload): Promise<BulkTeamInvitationResult>;
  cancelTeamInvitation(teamId: string, invitationId: string): Promise<AdminTeamDetail>;
  getTeamActivity(teamId: string, signal?: AbortSignal): Promise<TeamActivity[]>;
  getTeamTimeline(teamId: string, params: TeamTimelineParams, signal?: AbortSignal): Promise<PageResponse<TeamActivity>>;
  getMemberHistory(teamId: string, userId: string, params: TeamTimelineParams, signal?: AbortSignal): Promise<PageResponse<TeamActivity>>;
  getGroupingSuggestions(teamId: string, params: GroupingSuggestionParams, signal?: AbortSignal): Promise<TeamGroupingCandidate[]>;
  acceptInvitation(invitationId: string): Promise<AdminTeamDetail>;
  rejectInvitation(invitationId: string): Promise<AdminTeamDetail>;
}
