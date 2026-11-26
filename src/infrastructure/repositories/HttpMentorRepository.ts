import { apiBlobRequest, apiRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { mentorDashboardWorkResponse } from '@infrastructure/api/mentorDashboardResponse';
import { z } from 'zod';
import { getAccessToken } from './session';
import type { MentorAlert, MentorAssignment, MentorDashboard, MentorProjectOverview, MentorSession } from '@domain/entities/mentor';
import type { IMentorRepository } from '@application/ports/IMentorRepository';
import type { MentorSessionRangeParams, ScheduleMentorSessionPayload, UpdateMentorSessionPayload } from '@application/dtos';

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export class HttpMentorRepository implements IMentorRepository {
  listAssignments(signal?: AbortSignal): Promise<MentorAssignment[]> {
    return apiRequest<MentorAssignment[]>('/v1/mentors/me/assignments', { method: 'GET', accessToken: getAccessToken(), signal });
  }

  respondAssignment(projectId: string, accept: boolean): Promise<MentorAssignment> {
    return apiRequest<MentorAssignment>(`/v1/projects/${projectId}/mentor/${accept ? 'accept' : 'reject'}`, {
      method: 'POST', accessToken: getAccessToken(),
    });
  }

  listAlerts(signal?: AbortSignal): Promise<MentorAlert[]> {
    return apiRequest<MentorAlert[]>('/v1/mentors/me/alerts', { method: 'GET', accessToken: getAccessToken(), signal });
  }

  listProjects(signal?: AbortSignal): Promise<MentorProjectOverview[]> {
    return apiRequest<MentorProjectOverview[]>('/v1/mentors/me/projects', { method: 'GET', accessToken: getAccessToken(), signal });
  }

  async getDashboard(signal?: AbortSignal): Promise<MentorDashboard> {
    const response = await apiRequest<Omit<MentorDashboard, 'work'> & { work: unknown }>('/v1/mentors/me/dashboard',
      { method: 'GET', accessToken: getAccessToken(), signal });
    const work = mentorDashboardWorkResponse.safeParse(response?.work);
    if (!work.success) throw new ApiClientError('No se pudo leer el resumen de mentoría.', 502);
    return { ...response, work: work.data };
  }

  async getDashboardCover(projectId?: string, signal?: AbortSignal): Promise<Blob> {
    const path = projectId
      ? `/v1/mentors/me/dashboard/projects/${z.uuid().parse(projectId)}/cover`
      : '/v1/mentors/me/dashboard/cover';
    const image = await apiBlobRequest(path, {
      method: 'GET', accessToken: getAccessToken(), headers: { Accept: 'image/jpeg' }, signal,
    });
    if (image.type !== 'image/jpeg') throw new ApiClientError('La portada de asesoría no está disponible.', 502);
    return image;
  }

  scheduleSession(projectId: string, payload: ScheduleMentorSessionPayload): Promise<MentorSession> {
    return apiRequest<MentorSession>(`/v1/projects/${projectId}/sessions`, { method: 'POST', accessToken: getAccessToken(), body: payload });
  }

  listProjectSessions(projectId: string, signal?: AbortSignal): Promise<MentorSession[]> {
    return apiRequest<MentorSession[]>(`/v1/projects/${projectId}/sessions`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  listMySessions(params: MentorSessionRangeParams, signal?: AbortSignal): Promise<MentorSession[]> {
    return apiRequest<MentorSession[]>(`/v1/mentors/me/sessions${toQueryString(params)}`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  updateSession(projectId: string, sessionId: string, payload: UpdateMentorSessionPayload): Promise<MentorSession> {
    return apiRequest<MentorSession>(`/v1/projects/${projectId}/sessions/${sessionId}`, { method: 'PATCH', accessToken: getAccessToken(), body: payload });
  }

  // Multipart: fetch directo (apiRequest serializa a JSON); el navegador fija el boundary.
  async uploadMinutesFile(projectId: string, sessionId: string, file: File): Promise<MentorSession> {
    const formData = new FormData();
    formData.append('file', file);
    const token = getAccessToken();
    const response = await fetch(getApiUrl(`/v1/projects/${projectId}/sessions/${sessionId}/minutes-file`), {
      method: 'POST',
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });
    const text = await response.text();
    const payload = text ? (JSON.parse(text) as { data?: MentorSession; message?: string; code?: string }) : null;
    if (!response.ok) throw new ApiClientError(payload?.message ?? 'No pudimos subir el acta.', response.status, payload?.code);
    return payload?.data as MentorSession;
  }
}
