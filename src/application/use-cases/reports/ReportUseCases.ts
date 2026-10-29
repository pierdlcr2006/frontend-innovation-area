import type { MentorLoad, Report, ReportChart, ReportFile, ReportSchedule } from '@domain/entities/report';
import type { IReportRepository } from '@application/ports/IReportRepository';
import type { CreateReportSchedulePayload, ReportExportFormat, ReportFilterParams } from '@application/dtos';

export class GetReportDashboard {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<Report[]> {
    return this.repo.dashboard(params, signal);
  }
}

export class GetReport {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<Report> {
    return this.repo.get(type, params, signal);
  }
}

export class GetReportChart {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(type: string, params: ReportFilterParams, signal?: AbortSignal): Promise<ReportChart> {
    return this.repo.chart(type, params, signal);
  }
}

export class ExportReport {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(type: string, format: ReportExportFormat, params: ReportFilterParams): Promise<ReportFile> {
    return this.repo.export(type, format, params);
  }
}

export class ListReportSchedules {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<ReportSchedule[]> {
    return this.repo.listSchedules(signal);
  }
}

export class CreateReportSchedule {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(payload: CreateReportSchedulePayload): Promise<ReportSchedule> {
    return this.repo.createSchedule(payload);
  }
}

export class DeactivateReportSchedule {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(scheduleId: string): Promise<void> {
    return this.repo.deactivateSchedule(scheduleId);
  }
}

export class GetMentorLoad {
  private readonly repo: IReportRepository;
  constructor(repo: IReportRepository) { this.repo = repo; }
  execute(params: Pick<ReportFilterParams, 'from' | 'to'>, signal?: AbortSignal): Promise<MentorLoad> { return this.repo.mentorLoad(params, signal); }
}
