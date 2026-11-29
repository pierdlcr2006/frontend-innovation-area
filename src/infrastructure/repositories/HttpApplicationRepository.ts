import type { ApplicationChallengeOption } from '@domain';
import { apiRequest, apiBlobRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { ApplicationSummary, ApplicationDetail, ApplicationRequirements, ApplicationTeamLink, ReferralDocumentReview } from '@domain/entities/application';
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

// Wire DTO del endpoint de requisitos (nombres tal como los envía el backend).
type ApplicationDocumentRequirementWire = {
  documentType: string;
  maxFileSizeBytes: number;
  allowedExtensions: string[];
  allowedContentTypes: string[];
};

type ApplicationRequirementsWire = {
  eligible: boolean;
  blockingReasons: string[];
  originType: string;
  eventType: string;
  eventName: string;
  editionId: string;
  editionName: string;
  editionStartDate?: string | null;
  editionEndDate?: string | null;
  callId?: string | null;
  callTitle?: string | null;
  callStartDate?: string | null;
  callEndDate?: string | null;
  callRules?: string | null;
  callRequirements?: string | null;
  maxTeamSize?: number | null;
  challengeId?: string | null;
  challengeTitle?: string | null;
  challengeProblem?: string | null;
  challengeExpectedOutcome?: string | null;
  challengeSponsor?: string | null;
  innovationLineCode?: string | null;
  documentRequirements: ApplicationDocumentRequirementWire[];
};

function toApplicationRequirements(wire: ApplicationRequirementsWire): ApplicationRequirements {
  return { ...wire };
}

const APPLICATIONS_PATH = '/v1/applications';
const EDITIONS_PATH = '/v1/event-editions';

function toQueryString(params: Record<string, unknown>): string {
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

  async convertToProject(applicationId: string, input: CreateProjectPayload): Promise<string> {
    const result = await apiRequest<{ projectId: string }>(`${APPLICATIONS_PATH}/${applicationId}/project`, {
      method: 'POST', accessToken: getAccessToken(), body: input,
    });
    return result.projectId;
  }

  async getConvertedProjectId(applicationId: string): Promise<string> {
    const result = await apiRequest<{ projectId: string }>(`${APPLICATIONS_PATH}/${applicationId}/project`, {
      method: 'GET', accessToken: getAccessToken(),
    });
    return result.projectId;
  }

  reviewApplication(applicationId: string, input: ReviewApplicationInput): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}/review`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: input,
    });
  }

  listMyApplications(signal?: AbortSignal): Promise<ApplicationSummary[]> {
    return apiRequest<ApplicationSummary[]>(`${APPLICATIONS_PATH}/me`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getMyApplicationHistory(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return apiRequest<PageResponse<ApplicationSummary>>(`${APPLICATIONS_PATH}/me/history${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  getMyApplicationById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/me/${applicationId}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createApplication(payload: CreateApplicationPayload): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(APPLICATIONS_PATH, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  resubmitApplication(applicationId: string): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}/resubmit`, { method: 'POST', accessToken: getAccessToken() });
  }

  async createApplicationTeam(applicationId: string): Promise<ApplicationTeamLink> {
    const wire = await apiRequest<{ applicationId: string; team: { id: string; name: string } }>(
      `${APPLICATIONS_PATH}/${applicationId}/team`, { method: 'POST', accessToken: getAccessToken() },
    );
    return { applicationId: wire.applicationId, teamId: wire.team.id, teamName: wire.team.name };
  }

  listMyReferrals(params: ApplicationHistoryParams, signal?: AbortSignal): Promise<PageResponse<ApplicationSummary>> {
    return apiRequest<PageResponse<ApplicationSummary>>(`${APPLICATIONS_PATH}/referrals/me${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  getMyReferralById(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/referrals/${applicationId}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  downloadReferralDocument(referralId: string, documentId: string, signal?: AbortSignal): Promise<Blob> {
    return apiBlobRequest(`${APPLICATIONS_PATH}/referrals/${referralId}/documents/${documentId}`,
      { method: 'GET', accessToken: getAccessToken(), signal });
  }

  reviewReferralDocument(referralId: string, documentId: string, signal?: AbortSignal): Promise<ReferralDocumentReview> {
    return apiRequest<ReferralDocumentReview>(`${APPLICATIONS_PATH}/referrals/${referralId}/documents/${documentId}/ai-review`,
      { method: 'POST', accessToken: getAccessToken(), signal });
  }

  submitTeacherReferral(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.submitEditionApplication(`/v1/event-editions/${editionId}/applications/pitch-competition/teacher-referral`, input);
  }

  withdrawApplication(applicationId: string): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}/withdraw`, {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }

  submitApplication(applicationId: string): Promise<ApplicationDetail> {
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}/submit`, {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }

  // Edición de una postulación propia en estado SUBMITTED (JSON). El documento no
  // se reemplaza aquí (el endpoint no lo soporta todavía); `file` se ignora.
  updateApplication(applicationId: string, input: UpdateApplicationInput): Promise<ApplicationDetail> {
    const body = {
      title: input.title,
      solution: input.solution,
      campusCode: input.campusCode,
      ...(input.problem ? { problem: input.problem } : {}),
      ...(input.expectedImpact ? { expectedImpact: input.expectedImpact } : {}),
      ...(input.careerCode ? { careerCode: input.careerCode } : {}),
      members: (input.members ?? []).map((userId) => ({ userId })),
    };
    return apiRequest<ApplicationDetail>(`${APPLICATIONS_PATH}/${applicationId}`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body,
    });
  }

  searchMemberCandidates(editionId: string, params: MemberCandidateSearchParams, signal?: AbortSignal): Promise<PageResponse<MemberCandidate>> {
    return apiRequest<PageResponse<MemberCandidate>>(
      `${EDITIONS_PATH}/${editionId}/applications/member-candidates${toQueryString(params)}`,
      { method: 'GET', accessToken: getAccessToken(), signal },
    );
  }

  // Devuelve la postulación propia para la edición, o null si no existe (data: null).
  getMyEditionApplication(editionId: string, signal?: AbortSignal): Promise<ApplicationSummary | null> {
    return apiRequest<ApplicationSummary | null>(
      `${EDITIONS_PATH}/${editionId}/applications/me`,
      { method: 'GET', accessToken: getAccessToken(), signal },
    );
  }

  listOpenChallenges(editionId: string, signal?: AbortSignal): Promise<ApplicationChallengeOption[]> {
    return apiRequest<ApplicationChallengeOption[]>(`/v1/event-editions/${editionId}/applications/open-challenges`, { accessToken: getAccessToken(), signal });
  }

  async getApplicationRequirements(editionId: string, params: ApplicationRequirementsParams, signal?: AbortSignal): Promise<ApplicationRequirements> {
    const wire = await apiRequest<ApplicationRequirementsWire>(
      `${EDITIONS_PATH}/${editionId}/applications/requirements${toQueryString(params)}`,
      { method: 'GET', accessToken: getAccessToken(), signal },
    );
    return toApplicationRequirements(wire);
  }

  /**
   * Subida del documento de propuesta: es multipart/form-data, por lo que se usa
   * `fetch` crudo (apiRequest serializa a JSON). El navegador fija el boundary.
   */
  async uploadApplicationDocument(applicationId: string, input: UploadApplicationDocumentInput): Promise<ApplicationDetail> {
    const formData = new FormData();
    formData.append('file', input.file);

    const query = `?${new URLSearchParams({ documentType: input.documentType ?? 'ANNEX' }).toString()}`;
    const token = getAccessToken();
    const response = await fetch(getApiUrl(`${APPLICATIONS_PATH}/${applicationId}/documents${query}`), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const text = await response.text();
    const payload = text ? (JSON.parse(text) as { success?: boolean; data?: ApplicationDetail; message?: string }) : null;

    if (!response.ok) {
      throw new ApiClientError(payload?.message ?? 'No pudimos subir el documento.', response.status);
    }
    return payload?.data as ApplicationDetail;
  }

  submitPitchOpenCall(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.submitEditionApplication(`/v1/event-editions/${editionId}/applications/pitch-competition/open-call`, input);
  }

  submitInnovationChallenge(editionId: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    return this.submitEditionApplication(`/v1/event-editions/${editionId}/applications/innovation-challenge`, input);
  }

  /**
   * Postulación a una edición: multipart con una parte JSON `application` (la
   * propuesta) y una parte `file` (el documento). Se usa `fetch` crudo porque
   * apiRequest serializa a JSON y aquí se requiere FormData con un blob JSON.
   */
  private async submitEditionApplication(path: string, input: SubmitEditionApplicationInput): Promise<ApplicationDetail> {
    const { file, members, ...rest } = input;
    const application = {
      title: rest.title,
      ...(rest.challengeId ? { challengeId: rest.challengeId } : {}),
      ...(rest.teamId ? { teamId: rest.teamId } : {}),
      solution: rest.solution,
      campusCode: rest.campusCode,
      ...(rest.problem ? { problem: rest.problem } : {}),
      ...(rest.expectedImpact ? { expectedImpact: rest.expectedImpact } : {}),
      ...(rest.careerCode ? { careerCode: rest.careerCode } : {}),
      ...(members && members.length ? { members: members.map((userId) => ({ userId })) } : {}),
    };

    const formData = new FormData();
    formData.append('application', new Blob([JSON.stringify(application)], { type: 'application/json' }));
    formData.append('file', file);

    const token = getAccessToken();
    const response = await fetch(getApiUrl(path), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const text = await response.text();
    const payload = text ? (JSON.parse(text) as { success?: boolean; data?: ApplicationDetail; message?: string }) : null;

    if (!response.ok) {
      throw new ApiClientError(payload?.message ?? 'No pudimos enviar la postulación.', response.status);
    }
    return payload?.data as ApplicationDetail;
  }
}
