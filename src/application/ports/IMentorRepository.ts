import type { PageResponse } from '@shared/pagination';
import type { MentorAlert, MentorAssignment, MentorDashboard, MentorProjectOverview, MentorSession, MentorSessionRow } from '@domain/entities/mentor';
import type { MentorAssignmentPageQuery, MentorProjectPageQuery, MentorSessionPageQuery, MentorSessionRangeParams, ScheduleMentorSessionPayload, UpdateMentorSessionPayload } from '@application/dtos';

export interface IMentorRepository {
  getAssignmentProject(assignmentId: string, signal?: AbortSignal): Promise<{ summary: string | null; cover?: Blob }>;
  listAssignmentsPage(query: MentorAssignmentPageQuery, signal?: AbortSignal): Promise<PageResponse<MentorAssignment>>;
  listAssignments(signal?: AbortSignal): Promise<MentorAssignment[]>;
  respondAssignment(projectId: string, accept: boolean): Promise<MentorAssignment>;
  listProjectsPage(query: MentorProjectPageQuery, signal?: AbortSignal): Promise<PageResponse<MentorProjectOverview>>;
  listProjects(signal?: AbortSignal): Promise<MentorProjectOverview[]>;
  listAlerts(signal?: AbortSignal): Promise<MentorAlert[]>;
  getDashboard(signal?: AbortSignal): Promise<MentorDashboard>;
  getDashboardCover(projectId?: string, signal?: AbortSignal): Promise<Blob>;
  scheduleSession(projectId: string, payload: ScheduleMentorSessionPayload): Promise<MentorSession>;
  getSession(sessionId: string, signal?: AbortSignal): Promise<MentorSessionRow>;
  listProjectSessions(projectId: string, signal?: AbortSignal): Promise<MentorSession[]>;
  listMySessionsPage(query: MentorSessionPageQuery, signal?: AbortSignal): Promise<PageResponse<MentorSessionRow>>;
  downloadMinutes(projectId: string, sessionId: string): Promise<File>;
  listMySessions(params: MentorSessionRangeParams, signal?: AbortSignal): Promise<MentorSession[]>;
  updateSession(projectId: string, sessionId: string, payload: UpdateMentorSessionPayload): Promise<MentorSession>;
  uploadMinutesFile(projectId: string, sessionId: string, file: File): Promise<MentorSession>;
}
