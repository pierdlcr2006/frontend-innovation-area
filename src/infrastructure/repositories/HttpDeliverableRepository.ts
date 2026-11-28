import { apiBlobRequest, apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { DeliverableAiReview, DeliverableEvaluation, ProjectDeliverable, ProjectRubric } from '@domain/entities/deliverable';
import type { IDeliverableRepository } from '@application/ports/IDeliverableRepository';
import type { DeliverablePageQuery, EvaluateDeliverablePayload, MyEvaluationsParams } from '@application/dtos';
import type { PageResponse } from '@shared/pagination';

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

function documentPath(projectId: string, deliverableId: string, documentId: string) {
  return `/v1/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(deliverableId)}/document/${encodeURIComponent(documentId)}`;
}

export class HttpDeliverableRepository implements IDeliverableRepository {
  list(projectId: string, signal?: AbortSignal, filters?: DeliverablePageQuery): Promise<PageResponse<ProjectDeliverable>> {
    return apiRequest<PageResponse<ProjectDeliverable>>(`/v1/projects/${projectId}/deliverables/page${toQueryString(filters ?? {})}`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  downloadDocument(projectId: string, deliverableId: string, documentId: string, signal?: AbortSignal): Promise<Blob> {
    return apiBlobRequest(documentPath(projectId, deliverableId, documentId), {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  async reviewDocument(projectId: string, deliverableId: string, documentId: string, signal?: AbortSignal): Promise<DeliverableAiReview> {
    const result = await apiRequest<{ review: DeliverableAiReview }>(`${documentPath(projectId, deliverableId, documentId)}/ai-review`, {
      method: 'POST', accessToken: getAccessToken(), signal,
    });
    return result.review;
  }

  getRubric(rubricId: string, signal?: AbortSignal): Promise<ProjectRubric> {
    return apiRequest<ProjectRubric>(`/v1/rubrics/${rubricId}`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  evaluate(projectId: string, deliverableId: string, payload: EvaluateDeliverablePayload): Promise<DeliverableEvaluation> {
    return apiRequest<DeliverableEvaluation>(`/v1/projects/${projectId}/deliverables/${deliverableId}/evaluations`, {
      method: 'POST', accessToken: getAccessToken(), body: payload,
    });
  }

  submit(projectId: string, deliverableId: string, documentId: string): Promise<ProjectDeliverable> {
    return apiRequest<ProjectDeliverable>(`/v1/projects/${projectId}/deliverables/${deliverableId}/submit`, {
      method: 'POST', accessToken: getAccessToken(), body: { documentId },
    });
  }

  listMyEvaluations(params: MyEvaluationsParams, signal?: AbortSignal): Promise<PageResponse<DeliverableEvaluation>> {
    return apiRequest<PageResponse<DeliverableEvaluation>>(`/v1/mentors/me/evaluations${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }
}
