import { apiRequest } from '../../../lib/api';
import type {
  AdminTeamDetail,
  AdminTeamSearchParams,
  AdminTeamSummary,
  CreateTeamPayload,
  PageResponse,
  UpdateTeamPayload,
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

export function linkTeamProject(accessToken: string, teamId: string, projectId: string): Promise<void> {
  return apiRequest<void>(`/v1/teams/${teamId}/projects`, {
    method: 'POST',
    accessToken,
    body: { projectId },
  });
}

export function unlinkTeamProject(accessToken: string, teamId: string, projectId: string): Promise<void> {
  return apiRequest<void>(`/v1/teams/${teamId}/projects/${projectId}`, {
    method: 'DELETE',
    accessToken,
  });
}
