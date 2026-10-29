import { apiRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { ProjectMessage, ProjectMessagePage } from '@domain/entities/message';
import type { IProjectMessageRepository } from '@application/ports/IProjectMessageRepository';
import type { ProjectMessagesParams } from '@application/dtos';

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

const authHeader = (): Record<string, string> => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export class HttpProjectMessageRepository implements IProjectMessageRepository {
  list(projectId: string, params: ProjectMessagesParams, signal?: AbortSignal): Promise<ProjectMessagePage> {
    return apiRequest<ProjectMessagePage>(`/v1/projects/${projectId}/messages${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  async send(projectId: string, text: string, files?: File[]): Promise<ProjectMessage> {
    const url = `/v1/projects/${projectId}/messages`;
    if (!files || files.length === 0) {
      return apiRequest<ProjectMessage>(url, { method: 'POST', accessToken: getAccessToken(), body: { text } });
    }
    const form = new FormData();
    form.append('text', text);
    files.forEach((file) => form.append('files', file));
    const response = await fetch(getApiUrl(url), { method: 'POST', headers: { Accept: 'application/json', ...authHeader() }, body: form });
    const raw = await response.text();
    const body = raw ? (JSON.parse(raw) as { data?: ProjectMessage; message?: string; code?: string }) : null;
    if (!response.ok) throw new ApiClientError(body?.message ?? 'No pudimos enviar el mensaje.', response.status, body?.code);
    return body?.data as ProjectMessage;
  }

  // La descarga exige el token, por eso no se usa un enlace directo.
  async downloadAttachment(downloadPath: string): Promise<Blob> {
    const path = downloadPath.replace(/^\/api/, '');
    const response = await fetch(getApiUrl(path), { headers: authHeader() });
    if (!response.ok) throw new ApiClientError('No se pudo descargar el archivo.', response.status);
    return response.blob();
  }
}
