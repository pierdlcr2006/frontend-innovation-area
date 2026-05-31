import { apiRequest } from '../../../lib/api';
import type {
  AdminTeamDetail,
  AdminTeamProjectLink,
  AdminTeamSearchParams,
  AdminTeamSummary,
  BulkInviteTeamMembersPayload,
  CreateTeamPayload,
  InviteTeamMemberPayload,
  PageResponse,
  SearchUsersParams,
  TeamInvitationCandidate,
  TeamMember,
  TeamInvitation,
  UpdateTeamPayload,
  TeamActivity,
} from '../types';

function toQueryString(params: AdminTeamSearchParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function searchTeams(
  accessToken: string,
  params: AdminTeamSearchParams,
  signal?: AbortSignal
): Promise<PageResponse<AdminTeamSummary>> {
  return apiRequest<PageResponse<AdminTeamSummary>>(`/v1/teams${toQueryString(params)}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function getTeamById(
  accessToken: string,
  teamId: string,
  signal?: AbortSignal
): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function createTeam(accessToken: string, payload: CreateTeamPayload): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>('/v1/teams', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function updateTeam(
  accessToken: string,
  teamId: string,
  payload: UpdateTeamPayload
): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}`, {
    method: 'PUT',
    accessToken,
    body: payload,
  });
}

export function deleteTeam(accessToken: string, teamId: string): Promise<void> {
  return apiRequest<void>(`/v1/teams/${teamId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export function listTeamProjects(
  accessToken: string,
  teamId: string,
  signal?: AbortSignal
): Promise<AdminTeamProjectLink[]> {
  return apiRequest<AdminTeamProjectLink[]>(`/v1/teams/${teamId}/projects`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function linkTeamProject(accessToken: string, teamId: string, projectId: string): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/projects`, {
    method: 'POST',
    accessToken,
    body: { projectId },
  });
}

export function unlinkTeamProject(accessToken: string, teamId: string, projectId: string): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/projects/${projectId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export function listTeamInvitations(
  accessToken: string,
  teamId: string,
  signal?: AbortSignal
): Promise<TeamInvitation[]> {
  return apiRequest<TeamInvitation[]>(`/v1/teams/${teamId}/invitations`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function searchTeamInvitationCandidates(
  accessToken: string,
  teamId: string,
  params: SearchUsersParams,
  signal?: AbortSignal
): Promise<PageResponse<TeamInvitationCandidate>> {
  return apiRequest<PageResponse<TeamInvitationCandidate>>(`/v1/teams/${teamId}/invitation-candidates${toQueryString(params)}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function listTeamMembers(
  accessToken: string,
  teamId: string,
  signal?: AbortSignal
): Promise<TeamMember[]> {
  return apiRequest<TeamMember[]>(`/v1/teams/${teamId}/members`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function updateTeamMemberRole(
  accessToken: string,
  teamId: string,
  userId: string,
  role: string
): Promise<TeamMember> {
  return apiRequest<TeamMember>(`/v1/teams/${teamId}/members/${userId}/role`, {
    method: 'PATCH',
    accessToken,
    body: { role },
  });
}

export function removeTeamMember(accessToken: string, teamId: string, userId: string): Promise<void> {
  return apiRequest<void>(`/v1/teams/${teamId}/members/${userId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export function inviteTeamMember(
  accessToken: string,
  teamId: string,
  payload: InviteTeamMemberPayload
): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/invitations`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function inviteTeamMembersBulk(
  accessToken: string,
  teamId: string,
  payload: BulkInviteTeamMembersPayload
): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/invitations/bulk`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function cancelTeamInvitation(
  accessToken: string,
  teamId: string,
  invitationId: string
): Promise<AdminTeamDetail> {
  return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/invitations/${invitationId}/cancel`, {
    method: 'POST',
    accessToken,
  });
}

export function getTeamActivity(
  accessToken: string,
  teamId: string,
  signal?: AbortSignal
): Promise<TeamActivity[]> {
  return apiRequest<TeamActivity[]>(`/v1/teams/${teamId}/activity`, {
    method: 'GET',
    accessToken,
    signal,
  });
}
