import type { MentorLoad, Report, ReportChart, ReportFile, ReportSchedule } from '@domain/entities/report';
import type { CreateReportSchedulePayload, ReportExportFormat, ReportFilterParams } from '@application/dtos';

export interface IReportRepository {
  dashboard(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<Report[]>;
  get(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<Report>;
  chart(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<ReportChart>;
  export(type: string, format: ReportExportFormat, params: ReportFilterParams): Promise<ReportFile>;
  mentorLoad(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<MentorLoad>;
  listSchedules(signal?: AbortSignal): Promise<ReportSchedule[]>;
  createSchedule(payload: CreateReportSchedulePayload): Promise<ReportSchedule>;
  deactivateSchedule(scheduleId: string): Promise<void>;
}
