import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { PageResponse } from '@shared/pagination';
import type { IApplicationRepository } from '@application/ports/IApplicationRepository';
import type { ApplicationSearchParams, ReviewApplicationInput } from '@application/dtos';

const APPLICATIONS_PATH = '/v1/applications';

function toQueryString(params: ApplicationSearchParams): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export class HttpApplicationRepository implements IApplicationRepository {
  searchApplications(params: ApplicationSearchParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return apiRequest<PageResponse<ApplicationSummary>>(`${APPLICATIONS_PATH}${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  reviewApplication(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}/review`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: input,
    });
  }
}
