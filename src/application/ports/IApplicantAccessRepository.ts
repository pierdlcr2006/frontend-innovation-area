import type { ApplicantAccessRequest, PageResponse } from '@domain';

export interface IApplicantAccessRepository {
  getMine(signal?: AbortSignal): Promise<ApplicantAccessRequest | null>;
  request(): Promise<ApplicantAccessRequest>;
  listPending(page: number, signal?: AbortSignal): Promise<PageResponse<ApplicantAccessRequest>>;
  reject(id: string, reason: string): Promise<ApplicantAccessRequest>;
  approve(id: string): Promise<ApplicantAccessRequest>;
}
