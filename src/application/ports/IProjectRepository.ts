import type { MentorCandidate } from '@domain';
import type { PageResponse } from '@shared/pagination';
import type {
  AdminProjectDetail,
  AdminProjectMember,
  AdminProjectStage,
  AdminProjectSummary,
  ProjectComment,
  ProjectEvaluation,
  ProjectKpi,
  ProjectTimelineEvent,
  ProjectDocument,
  MentoringFeedback,
  ProjectMentoring,
} from '@domain/entities/project';
import type { AdminTeamSummary } from '@domain/entities/team';
import type { AddMemberPayload, AdminProjectSearchParams, CreateProjectPayload, StageFeedbackPayload, UpdateProjectPayload } from '@application/dtos';
import type { MentorAssignment } from '@domain/entities/mentor';

export type AddProjectStagePayload = { name: string; description?: string; startDate?: string; endDate?: string; orderIndex: number };
export type EvaluateProjectPayload = { score: number; feedback: string };
export type RecordProjectKpiPayload = { name: string; targetValue: number; currentValue: number };
export type AddProjectCommentPayload = { content: string };
export type ProjectTeamCandidatesParams = { search?: string; campusCode?: string; tag?: string; page?: number; size?: number; sort?: string };

export interface IProjectRepository {
  searchProjects(params: AdminProjectSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminProjectSummary>>;
  getCover(projectId: string, signal?: AbortSignal): Promise<Blob>;
  getProjectById(projectId: string, signal?: AbortSignal): Promise<AdminProjectDetail>;
  changeProjectStatus(projectId: string, status: string, reason?: string): Promise<AdminProjectSummary>;
  createProject(payload: CreateProjectPayload): Promise<AdminProjectSummary>;
  updateProject(projectId: string, payload: UpdateProjectPayload): Promise<AdminProjectSummary>;
  deleteProject(projectId: string): Promise<void>;
  listProjectStages(projectId: string, signal?: AbortSignal): Promise<AdminProjectStage[]>;
  addProjectStage(projectId: string, payload: AddProjectStagePayload): Promise<AdminProjectStage>;
  completeProjectStage(projectId: string, stageId: string): Promise<void>;
  downloadProjectDocument(url: string, signal?: AbortSignal): Promise<Blob>;
  listProjectDocuments(projectId: string, signal?: AbortSignal): Promise<ProjectDocument[]>;
  uploadProjectDocumentFile(projectId: string, file: File, documentType: string): Promise<ProjectDocument>;
  deleteProjectDocument(projectId: string, documentId: string): Promise<void>;
  evaluateProject(projectId: string, payload: EvaluateProjectPayload): Promise<ProjectEvaluation>;
  listProjectEvaluations(projectId: string, signal?: AbortSignal): Promise<ProjectEvaluation[]>;
  addProjectComment(projectId: string, payload: AddProjectCommentPayload): Promise<ProjectComment>;
  getProjectTeamCandidates(projectId: string, params: ProjectTeamCandidatesParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>>;
  listProjectTimeline(projectId: string, signal?: AbortSignal): Promise<ProjectTimelineEvent[]>;
  listProjectKpis(projectId: string, signal?: AbortSignal): Promise<ProjectKpi[]>;
  recordProjectKpi(projectId: string, payload: RecordProjectKpiPayload): Promise<ProjectKpi>;
  searchMentorCandidates(projectId: string, search: string, signal?: AbortSignal): Promise<MentorCandidate[]>;
  assignProjectMentor(projectId: string, mentorUserId: string): Promise<MentorAssignment>;
  addProjectMember(projectId: string, payload: AddMemberPayload): Promise<AdminProjectMember>;
  removeProjectMember(projectId: string, userId: string): Promise<void>;
  getProjectMentoring(projectId: string, signal?: AbortSignal): Promise<ProjectMentoring>;
  addMentorFeedback(projectId: string, content: string): Promise<MentoringFeedback>;
  editMentorFeedback(projectId: string, feedbackId: string, content: string): Promise<MentoringFeedback>;
  deleteMentorFeedback(projectId: string, feedbackId: string): Promise<void>;
  addStageFeedback(projectId: string, stageId: string, payload: StageFeedbackPayload): Promise<MentoringFeedback>;
}
