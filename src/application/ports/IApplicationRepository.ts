import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { MemberCandidate } from '@domain/entities/member-candidate';
import type { PageResponse } from '@shared/pagination';
import type {
  ApplicationSearchParams,
  ReviewApplicationInput,
  CreateApplicationPayload,
  UploadApplicationDocumentInput,
  SubmitEditionApplicationInput,
  UpdateApplicationInput,
  MemberCandidateSearchParams,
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
  updateApplication(applicationId: string, input: UpdateApplicationInput): Promise<ApplicationDetail>;
  // ── Postular a una edición ──
  submitPitchOpenCall(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  submitInnovationChallenge(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  // Postulación propia del usuario para una edición (null si no existe).
  getMyEditionApplication(editionId: string, signal?: AbortSignal): Promise<ApplicationSummary | null>;
  // ── Integrantes elegibles ──
  searchMemberCandidates(editionId: string, params: MemberCandidateSearchParams, signal?: AbortSignal): Promise<PageResponse<MemberCandidate>>;
}
