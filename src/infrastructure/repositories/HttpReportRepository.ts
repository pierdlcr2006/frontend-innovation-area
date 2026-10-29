import { apiRequest, getApiUrl, ApiClientError } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { MentorLoad, Report, ReportChart, ReportFile, ReportSchedule } from '@domain/entities/report';
import type { IReportRepository } from '@application/ports/IReportRepository';
import type { CreateReportSchedulePayload, ReportExportFormat, ReportFilterParams } from '@application/dtos';

const REPORTS_PATH = '/v1/reports';

type DashboardWire = { reports: Report[] };

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

function fileNameFrom(disposition: string | null, fallback: string): string {
  const match = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  return match ? decodeURIComponent(match[1]) : fallback;
}

export class HttpReportRepository implements IReportRepository {
  async dashboard(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<Report[]> {
    const wire = await apiRequest<DashboardWire>(`${REPORTS_PATH}/dashboard${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
    return wire?.reports ?? [];
  }

  get(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<Report> {
    return apiRequest<Report>(`${REPORTS_PATH}/${type}${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  chart(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<ReportChart> {
    return apiRequest<ReportChart>(`${REPORTS_PATH}/${type}/chart${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  // Descarga binaria (PDF/XLSX): apiRequest asume JSON, por eso se usa fetch.
  async export(type: string, format: ReportExportFormat, params: ReportFilterParams): Promise<ReportFile> {
    const token = getAccessToken();
    const response = await fetch(getApiUrl(`${REPORTS_PATH}/${type}/export${toQueryString({ ...params, format })}`), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      const text = await response.text();
      let message = 'No se pudo exportar el reporte.';
      try { message = (JSON.parse(text) as { message?: string }).message ?? message; } catch { /* cuerpo no JSON */ }
      throw new ApiClientError(message, response.status);
    }
    const extension = format === 'XLSX' ? 'xlsx' : 'pdf';
    return {
      blob: await response.blob(),
      fileName: fileNameFrom(response.headers.get('Content-Disposition'), `reporte-${type.toLowerCase()}.${extension}`),
    };
  }

  mentorLoad(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<MentorLoad> {
    return apiRequest<MentorLoad>(`${REPORTS_PATH}/MENTOR_LOAD${toQueryString(params)}`, {
      method: 'GET', accessToken: getAccessToken(), signal,
    });
  }

  listSchedules(signal?: AbortSignal): Promise<ReportSchedule[]> {
    return apiRequest<ReportSchedule[]>(`${REPORTS_PATH}/schedules`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  createSchedule(payload: CreateReportSchedulePayload): Promise<ReportSchedule> {
    return apiRequest<ReportSchedule>(`${REPORTS_PATH}/schedules`, {
      method: 'POST', accessToken: getAccessToken(), body: payload,
    });
  }

  async deactivateSchedule(scheduleId: string): Promise<void> {
    await apiRequest<unknown>(`${REPORTS_PATH}/schedules/${scheduleId}`, { method: 'DELETE', accessToken: getAccessToken() });
  }
}
