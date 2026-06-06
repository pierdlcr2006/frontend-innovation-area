import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { PageResponse } from '@shared/pagination';
import type { ApplicationSearchParams, ReviewApplicationInput } from '@application/dtos';

export interface IApplicationRepository {
  searchApplications(params: ApplicationSearchParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>>;
  getApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail>;
  reviewApplication(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail>;
}
