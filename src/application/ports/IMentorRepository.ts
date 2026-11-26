import type { MentorAlert, MentorAssignment, MentorDashboard, MentorProjectOverview, MentorSession } from '@domain/entities/mentor';
import type { MentorSessionRangeParams, ScheduleMentorSessionPayload, UpdateMentorSessionPayload } from '@application/dtos';

export interface IMentorRepository {
  listAssignments(signal?: AbortSignal): Promise<MentorAssignment[]>;
  respondAssignment(projectId: string, accept: boolean): Promise<MentorAssignment>;
  listProjects(signal?: AbortSignal): Promise<MentorProjectOverview[]>;
  listAlerts(signal?: AbortSignal): Promise<MentorAlert[]>;
  getDashboard(signal?: AbortSignal): Promise<MentorDashboard>;
  getDashboardCover(projectId?: string, signal?: AbortSignal): Promise<Blob>;
  scheduleSession(projectId: string, payload: ScheduleMentorSessionPayload): Promise<MentorSession>;
  listProjectSessions(projectId: string, signal?: AbortSignal): Promise<MentorSession[]>;
  listMySessions(params: MentorSessionRangeParams, signal?: AbortSignal): Promise<MentorSession[]>;
  updateSession(projectId: string, sessionId: string, payload: UpdateMentorSessionPayload): Promise<MentorSession>;
  uploadMinutesFile(projectId: string, sessionId: string, file: File): Promise<MentorSession>;
}
