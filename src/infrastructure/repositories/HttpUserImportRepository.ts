import { apiRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { PageResponse } from '@shared/pagination';
import type { UserImportBatch, UserImportRow } from '@domain/entities/userImport';
import type { IUserImportRepository } from '@application/ports/IUserImportRepository';

const IMPORTS_PATH = '/v1/users/imports';

export class HttpUserImportRepository implements IUserImportRepository {
  async downloadTemplate(): Promise<Blob> {
    const token = getAccessToken();
    const response = await fetch(getApiUrl(`${IMPORTS_PATH}/template`), {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      throw new ApiClientError('No pudimos descargar la plantilla de importación.', response.status);
    }

    return response.blob();
  }

  async validateFile(file: File): Promise<UserImportBatch> {
    const formData = new FormData();
    formData.append('file', file);

    const token = getAccessToken();
    const response = await fetch(getApiUrl(`${IMPORTS_PATH}/validate`), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const text = await response.text();
    const payload = text ? (JSON.parse(text) as { success?: boolean; data?: UserImportBatch; message?: string }) : null;

    if (!response.ok) {
      throw new ApiClientError(payload?.message ?? 'No pudimos validar el archivo.', response.status);
    }

    return payload?.data as UserImportBatch;
  }

  getBatch(batchId: string, signal?: AbortSignal): Promise<UserImportBatch> {
    return apiRequest<UserImportBatch>(`${IMPORTS_PATH}/${batchId}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  listRows(batchId: string, page: number, size: number, signal?: AbortSignal): Promise<PageResponse<UserImportRow>> {
    const query = new URLSearchParams({ page: String(page), size: String(size) }).toString();
    return apiRequest<PageResponse<UserImportRow>>(`${IMPORTS_PATH}/${batchId}/rows?${query}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  confirmImport(batchId: string): Promise<UserImportBatch> {
    return apiRequest<UserImportBatch>(`${IMPORTS_PATH}/${batchId}/confirm`, {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }
}
