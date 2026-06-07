import { apiRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { ApplicationSummary, ApplicationDetail } from '@domain/entities/application';
import type { PageResponse } from '@shared/pagination';
import type { IApplicationRepository } from '@application/ports/IApplicationRepository';
import type {
  ApplicationSearchParams,
  ReviewApplicationInput,
  CreateApplicationPayload,
  UploadApplicationDocumentInput,
  SubmitEditionApplicationInput,
} from '@application/dtos';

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

  listMyApplications(signal?: AbortSignal): Promise<ApplicationSummary[]> {
    return apiRequest<ApplicationSummary[]>(`${APPLICATIONS_PATH}/me`, {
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

  /**
   * Subida del documento de propuesta: es multipart/form-data, por lo que se usa
   * `fetch` crudo (apiRequest serializa a JSON). El navegador fija el boundary.
   */
  async uploadApplicationDocument(applicationId: string, input: UploadApplicationDocumentInput): Promise<ApplicationDetail> {
    const formData = new FormData();
    formData.append('file', input.file);

    const query = input.documentType ? `?${new URLSearchParams({ documentType: input.documentType }).toString()}` : '';
    const token = getAccessToken();
    const response = await fetch(getApiUrl(`${APPLICATIONS_PATH}/${applicationId}/documents/upload${query}`), {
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
    const { file, ...rest } = input;
    const application = {
      title: rest.title,
      solution: rest.solution,
      campusCode: rest.campusCode,
      ...(rest.problem ? { problem: rest.problem } : {}),
      ...(rest.expectedImpact ? { expectedImpact: rest.expectedImpact } : {}),
      ...(rest.careerCode ? { careerCode: rest.careerCode } : {}),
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
