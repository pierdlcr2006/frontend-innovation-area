import type { MentorAlert, MentorAssignment, MentorDashboard, MentorProjectOverview, MentorSession } from '@domain/entities/mentor';
import type { IMentorRepository } from '@application/ports/IMentorRepository';
import type { MentorSessionRangeParams, ScheduleMentorSessionPayload, UpdateMentorSessionPayload } from '@application/dtos';

export class ListMentorAssignments {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<MentorAssignment[]> { return this.repo.listAssignments(signal); }
}

export class RespondMentorAssignment {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(projectId: string, accept: boolean): Promise<MentorAssignment> { return this.repo.respondAssignment(projectId, accept); }
}

export class ListMentorProjects {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<MentorProjectOverview[]> { return this.repo.listProjects(signal); }
}

export class GetMentorDashboard {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<MentorDashboard> { return this.repo.getDashboard(signal); }
}

export class GetMentorDashboardCover {
  private readonly repo: IMentorRepository;

  constructor(repo: IMentorRepository) { this.repo = repo; }

  execute(projectId?: string, signal?: AbortSignal): Promise<Blob> {
    return this.repo.getDashboardCover(projectId, signal);
  }
}

export class ScheduleMentorSession {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(projectId: string, payload: ScheduleMentorSessionPayload): Promise<MentorSession> { return this.repo.scheduleSession(projectId, payload); }
}

export class ListProjectSessions {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<MentorSession[]> { return this.repo.listProjectSessions(projectId, signal); }
}

export class ListMentorSessions {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(params: MentorSessionRangeParams, signal?: AbortSignal): Promise<MentorSession[]> { return this.repo.listMySessions(params, signal); }
}

export class UpdateMentorSession {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(projectId: string, sessionId: string, payload: UpdateMentorSessionPayload): Promise<MentorSession> { return this.repo.updateSession(projectId, sessionId, payload); }
}

export class UploadMentorSessionMinutes {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(projectId: string, sessionId: string, file: File): Promise<MentorSession> { return this.repo.uploadMinutesFile(projectId, sessionId, file); }
}

export class ListMentorAlerts {
  private readonly repo: IMentorRepository;
  constructor(repo: IMentorRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<MentorAlert[]> { return this.repo.listAlerts(signal); }
}
