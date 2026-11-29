import type { BulkTeamInvitationResult } from '@domain';
import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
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
import type { ITeamRepository } from '@application/ports/ITeamRepository';
import type {
  AdminTeamSearchParams,
  BulkInviteTeamMembersPayload,
  CreateTeamPayload,
  GroupingSuggestionParams,
  TeamTimelineParams,
  SearchUsersParams,
  UpdateTeamPayload,
} from '@application/dtos';

function toQueryString(params: AdminTeamSearchParams | SearchUsersParams | TeamTimelineParams | GroupingSuggestionParams): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export class HttpTeamRepository implements ITeamRepository {
  searchTeams(params: AdminTeamSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>> {
    return apiRequest<PageResponse<AdminTeamSummary>>(`/v1/teams${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getTeamById(teamId: string, signal?: AbortSignal): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createTeam(payload: CreateTeamPayload): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>('/v1/teams', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  updateTeam(teamId: string, payload: UpdateTeamPayload): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}`, {
      method: 'PUT',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  deleteTeam(teamId: string): Promise<void> {
    return apiRequest<void>(`/v1/teams/${teamId}`, {
      method: 'DELETE',
      accessToken: getAccessToken(),
    });
  }

  listTeamProjects(teamId: string, signal?: AbortSignal): Promise<AdminTeamProjectLink[]> {
    return apiRequest<AdminTeamProjectLink[]>(`/v1/teams/${teamId}/projects`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  linkTeamProject(teamId: string, projectId: string): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/projects`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: { projectId },
    });
  }

  unlinkTeamProject(teamId: string, projectId: string): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/projects/${projectId}`, {
      method: 'DELETE',
      accessToken: getAccessToken(),
    });
  }

  listTeamInvitations(teamId: string, signal?: AbortSignal): Promise<TeamInvitation[]> {
    return apiRequest<TeamInvitation[]>(`/v1/teams/${teamId}/invitations`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  searchInvitationCandidates(
    teamId: string,
    params: SearchUsersParams,
    signal?: AbortSignal,
  ): Promise<PageResponse<TeamInvitationCandidate>> {
    return apiRequest<PageResponse<TeamInvitationCandidate>>(
      `/v1/teams/${teamId}/invitation-candidates${toQueryString(params)}`,
      {
        method: 'GET',
        accessToken: getAccessToken(),
        signal,
      },
    );
  }

  listTeamMembers(teamId: string, signal?: AbortSignal): Promise<TeamMember[]> {
    return apiRequest<TeamMember[]>(`/v1/teams/${teamId}/members`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  updateTeamMemberRole(teamId: string, userId: string, role: string): Promise<TeamMember> {
    return apiRequest<TeamMember>(`/v1/teams/${teamId}/members/${userId}/role`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { role },
    });
  }

  removeTeamMember(teamId: string, userId: string): Promise<void> {
    return apiRequest<void>(`/v1/teams/${teamId}/members/${userId}`, {
      method: 'DELETE',
      accessToken: getAccessToken(),
    });
  }

  inviteTeamMembersBulk(teamId: string, payload: BulkInviteTeamMembersPayload): Promise<BulkTeamInvitationResult> {
    return apiRequest<BulkTeamInvitationResult>(`/v1/teams/${teamId}/invitations/bulk`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  cancelTeamInvitation(teamId: string, invitationId: string): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/${teamId}/invitations/${invitationId}/cancel`, {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }

  getTeamActivity(teamId: string, signal?: AbortSignal): Promise<TeamActivity[]> {
    return apiRequest<TeamActivity[]>(`/v1/teams/${teamId}/activity`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getTeamTimeline(teamId: string, params: TeamTimelineParams, signal?: AbortSignal): Promise<PageResponse<TeamActivity>> {
    return apiRequest<PageResponse<TeamActivity>>(`/v1/teams/${teamId}/timeline${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  getMemberHistory(teamId: string, userId: string, params: TeamTimelineParams, signal?: AbortSignal): Promise<PageResponse<TeamActivity>> {
    return apiRequest<PageResponse<TeamActivity>>(`/v1/teams/${teamId}/members/${userId}/history${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  getGroupingSuggestions(teamId: string, params: GroupingSuggestionParams, signal?: AbortSignal): Promise<TeamGroupingCandidate[]> {
    return apiRequest<TeamGroupingCandidate[]>(`/v1/teams/${teamId}/grouping-suggestions${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  acceptInvitation(invitationId: string): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/invitations/${invitationId}/accept`, { method: 'POST', accessToken: getAccessToken() });
  }

  rejectInvitation(invitationId: string): Promise<AdminTeamDetail> {
    return apiRequest<AdminTeamDetail>(`/v1/teams/invitations/${invitationId}/reject`, { method: 'POST', accessToken: getAccessToken() });
  }
}
