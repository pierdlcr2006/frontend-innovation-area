import type { ApplicationChallengeOption } from '@domain';
import type { ApplicationSummary, ApplicationDetail, ApplicationRequirements, ApplicationTeamLink, ReferralDocumentReview } from '@domain/entities/application';
import type { MemberCandidate } from '@domain/entities/member-candidate';
import type { PageResponse } from '@shared/pagination';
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

export interface IApplicationRepository {
  // ── Revisión (admin) ──
  searchApplications(params: ApplicationSearchParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>>;
  getApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail>;
  convertToProject(applicationId: string, input: CreateProjectPayload): Promise<string>;
  getConvertedProjectId(applicationId: string): Promise<string>;
  reviewApplication(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail>;

  // ── Postulante (participante) ──
  listMyApplications(signal?: AbortSignal): Promise<ApplicationSummary[]>;
  // Historial paginado y ordenado desde la más reciente, con acciones habilitadas por estado.
  getMyApplicationHistory(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>>;
  // Detalle completo de una postulación propia (integrantes, documentos, revisiones).
  getMyApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail>;
  createApplication(payload: CreateApplicationPayload): Promise<ApplicationDetail>;
  withdrawApplication(applicationId: string): Promise<ApplicationDetail>;
  submitApplication(applicationId: string): Promise<ApplicationDetail>;
  uploadApplicationDocument(applicationId: string, input: UploadApplicationDocumentInput): Promise<ApplicationDetail>;
  updateApplication(applicationId: string, input: UpdateApplicationInput): Promise<ApplicationDetail>;
  // Reenvía una postulación OBSERVED (vuelve a SUBMITTED).
  resubmitApplication(applicationId: string): Promise<ApplicationDetail>;
  // Crea (o recupera) el equipo vinculado a la postulación; devuelve su id.
  createApplicationTeam(applicationId: string): Promise<ApplicationTeamLink>;

  // ── Docente referente ──
  listMyReferrals(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>>;
  getMyReferralById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail>;
  downloadReferralDocument(referralId: string, documentId: string, signal?: AbortSignal): Promise<Blob>;
  reviewReferralDocument(referralId: string, documentId: string, signal?: AbortSignal): Promise<ReferralDocumentReview>;
  submitTeacherReferral(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  // ── Postular a una edición ──
  submitPitchOpenCall(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  submitInnovationChallenge(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail>;
  // Postulación propia del usuario para una edición (null si no existe).
  getMyEditionApplication(editionId: string, signal?: AbortSignal): Promise<ApplicationSummary | null>;
  // Reglas y elegibilidad para construir el formulario antes de postular.
  listOpenChallenges(editionId: string, signal?: AbortSignal): Promise<ApplicationChallengeOption[]>;
  getApplicationRequirements(editionId: string, params: ApplicationRequirementsParams, signal?: AbortSignal): Promise<ApplicationRequirements>;
  // ── Integrantes elegibles ──
  searchMemberCandidates(editionId: string, params: MemberCandidateSearchParams, signal?: AbortSignal): Promise<PageResponse<MemberCandidate>>;
}
