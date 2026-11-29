import type { ApplicationChallengeOption } from '@domain';
import type { ApplicationTeamLink } from '@domain/entities/application';
import type { ApplicationSummary, ApplicationDetail, ApplicationRequirements } from '@domain/entities/application';
import type { MemberCandidate } from '@domain/entities/member-candidate';
import type { PageResponse } from '@shared/pagination';
import type { IApplicationRepository } from '@application/ports/IApplicationRepository';
import type {
  ApplicationSearchParams,
  ReviewApplicationInput,
  CreateProjectPayload,
  CreateApplicationPayload,
  UploadApplicationDocumentInput,
  SubmitEditionApplicationInput,
  UpdateApplicationInput,
  MemberCandidateSearchParams,
  ApplicationHistoryParams,
  ApplicationRequirementsParams,
} from '@application/dtos';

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

export class ConvertApplicationToProject {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, input: CreateProjectPayload): Promise<string> {
    return this.repo.convertToProject(applicationId, input);
  }
}

export class GetConvertedApplicationProject {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string): Promise<string> {
    return this.repo.getConvertedProjectId(applicationId);
  }
}

export class ReviewApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail> {
    return this.repo.reviewApplication(applicationId, input);
  }
}

export class ListMyApplications {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<ApplicationSummary[]> {
    return this.repo.listMyApplications(signal);
  }
}

export class CreateApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(payload: CreateApplicationPayload): Promise<ApplicationDetail> {
    return this.repo.createApplication(payload);
  }
}

export class WithdrawApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string): Promise<ApplicationDetail> {
    return this.repo.withdrawApplication(applicationId);
  }
}

export class SubmitApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string): Promise<ApplicationDetail> {
    return this.repo.submitApplication(applicationId);
  }
}

export class UploadApplicationDocument {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, input: UploadApplicationDocumentInput): Promise<ApplicationDetail> {
    return this.repo.uploadApplicationDocument(applicationId, input);
  }
}

export class SubmitPitchOpenCallApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.repo.submitPitchOpenCall(editionId, input);
  }
}

export class SubmitInnovationChallengeApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.repo.submitInnovationChallenge(editionId, input);
  }
}

export class UpdateApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, input: UpdateApplicationInput): Promise<ApplicationDetail> {
    return this.repo.updateApplication(applicationId, input);
  }
}

export class SearchApplicationMemberCandidates {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, params: MemberCandidateSearchParams, signal?: AbortSignal): Promise<PageResponse<MemberCandidate>> {
    return this.repo.searchMemberCandidates(editionId, params, signal);
  }
}

export class GetMyEditionApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, signal?: AbortSignal): Promise<ApplicationSummary | null> {
    return this.repo.getMyEditionApplication(editionId, signal);
  }
}

export class GetMyApplicationHistory {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return this.repo.getMyApplicationHistory(params, signal);
  }
}

export class GetMyApplicationById {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return this.repo.getMyApplicationById(applicationId, signal);
  }
}

export class GetApplicationRequirements {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, params: ApplicationRequirementsParams, signal?: AbortSignal): Promise<ApplicationRequirements> {
    return this.repo.getApplicationRequirements(editionId, params, signal);
  }
}

export class ResubmitApplication {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string): Promise<ApplicationDetail> {
    return this.repo.resubmitApplication(applicationId);
  }
}

export class CreateApplicationTeam {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string): Promise<ApplicationTeamLink> {
    return this.repo.createApplicationTeam(applicationId);
  }
}

export class ListMyReferrals {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return this.repo.listMyReferrals(params, signal);
  }
}

export class GetMyReferral {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return this.repo.getMyReferralById(applicationId, signal);
  }
}

export class SubmitTeacherReferral {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.repo.submitTeacherReferral(editionId, input);
  }
}

export class DownloadReferralDocument {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(referralId: string, documentId: string, signal?: AbortSignal) {
    return this.repo.downloadReferralDocument(referralId, documentId, signal);
  }
}

export class ReviewReferralDocument {
  private readonly repo: IApplicationRepository;
  constructor(repo: IApplicationRepository) { this.repo = repo; }
  execute(referralId: string, documentId: string, signal?: AbortSignal) {
    return this.repo.reviewReferralDocument(referralId, documentId, signal);
  }
}

export class ListOpenApplicationChallenges {
  private readonly repo: IApplicationRepository;
  constructor(repository: IApplicationRepository) { this.repo = repository; }
  execute(editionId: string, signal?: AbortSignal): Promise<ApplicationChallengeOption[]> {
    return this.repo.listOpenChallenges(editionId, signal);
  }
}
