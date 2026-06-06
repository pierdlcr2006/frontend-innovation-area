import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { PageResponse } from '@shared/pagination';
import type { IApplicationRepository } from '@application/ports/IApplicationRepository';
import type { ApplicationSearchParams, ReviewApplicationInput } from '@application/dtos';

export class SearchApplications {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(params: ApplicationSearchParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return this.repo.searchApplications(params, signal);
  }
}

export class GetApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return this.repo.getApplicationById(applicationId, signal);
  }
}

export class ReviewApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail> {
    return this.repo.reviewApplication(applicationId, input);
  }
}
