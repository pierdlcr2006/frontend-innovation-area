import { apiRequest } from '../../../lib/api';
import type {
  PageResponse,
  ProjectResponse,
  ProjectSearchParams,
  ProjectSummaryResponse,
} from '../types';

function toQueryString(params: ProjectSearchParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function searchProjects(
  accessToken: string,
  params: ProjectSearchParams,
  signal?: AbortSignal
): Promise<PageResponse<ProjectSummaryResponse>> {
  return apiRequest<PageResponse<ProjectSummaryResponse>>(`/v1/projects${toQueryString(params)}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function getProjectById(
  accessToken: string,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectResponse> {
  return apiRequest<ProjectResponse>(`/v1/projects/${projectId}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}
