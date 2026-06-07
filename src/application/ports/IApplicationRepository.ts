import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { PageResponse } from '@shared/pagination';
import type {
  ApplicationSearchParams,
  ReviewApplicationInput,
  CreateApplicationPayload,
  UploadApplicationDocumentInput,
  SubmitEditionApplicationInput,
} from '@application/dtos';

export interface IApplicationRepository {
  // ── Revisión (admin) ──
  searchApplications(params: ApplicationSearchParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>>;
  getApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail>;
  reviewApplication(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail>;

  // ── Postulante (participante) ──
  listMyApplications(signal?: AbortSignal): Promise<ApplicationSummary[]>;
  createApplication(payload: CreateApplicationPayload): Promise<ApplicationDetail>;
  withdrawApplication(applicationId: string): Promise<ApplicationDetail>;
  submitApplication(applicationId: string): Promise<ApplicationDetail>;
  uploadApplicationDocument(applicationId: string, input: UploadApplicationDocumentInput): Promise<ApplicationDetail>;
  // ── Postular a una edición ──
  submitPitchOpenCall(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  submitInnovationChallenge(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
}
