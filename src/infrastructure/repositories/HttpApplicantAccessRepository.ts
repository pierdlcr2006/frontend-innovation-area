import type { IApplicantAccessRepository } from '@application/ports/IApplicantAccessRepository';
import type { ApplicantAccessRequest, PageResponse } from '@domain';
import { apiRequest } from '@infrastructure/api/httpClient';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

const path = '/v1/applicant-access';
const token = () => useAuthStore.getState().session?.accessToken ?? null;

export class HttpApplicantAccessRepository implements IApplicantAccessRepository {
  getMine(signal?: AbortSignal) {
    return apiRequest<ApplicantAccessRequest | null>(`${path}/me`, { accessToken: token(), signal });
  }

  request() {
    return apiRequest<ApplicantAccessRequest>(`${path}/me`, { accessToken: token(), method: 'POST' });
  }

  listPending(page: number, signal?: AbortSignal) {
    return apiRequest<PageResponse<ApplicantAccessRequest>>(`${path}/requests?page=${page}`, { accessToken: token(), signal });
  }

  reject(id: string, reason: string) {
    return apiRequest<ApplicantAccessRequest>(`${path}/requests/${encodeURIComponent(id)}/reject`, {
      accessToken: token(), method: 'POST', body: { reason },
    });
  }

  approve(id: string) {
    return apiRequest<ApplicantAccessRequest>(`${path}/requests/${encodeURIComponent(id)}/approve`, {
      accessToken: token(), method: 'POST',
    });
  }
}
