import * as projectsApi from '@infrastructure/api/projectsApi';
import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { PageResponse } from '@shared/pagination';
import type {
  AdminProjectDetail,
  AdminProjectMember,
  AdminProjectStage,
  AdminProjectSummary,
  ProjectComment,
  ProjectDocument,
  ProjectEvaluation,
  ProjectKpi,
  ProjectTimelineEvent,
  MentoringFeedback,
  ProjectMentoring,
} from '@domain/entities/project';
import type { AdminTeamSummary } from '@domain/entities/team';
import type {
  AddProjectCommentPayload,
  AddProjectStagePayload,
  EvaluateProjectPayload,
  IProjectRepository,
  ProjectTeamCandidatesParams,
  RecordProjectKpiPayload,
} from '@application/ports/IProjectRepository';
import type { AddMemberPayload, AdminProjectSearchParams, CreateProjectPayload, UpdateProjectPayload } from '@application/dtos';

/**
 * Implementación del contrato IProjectRepository. Delega en el módulo HTTP de
 * bajo nivel `projectsApi` (que conserva el fallback a datos mock), inyectando
 * el token de sesión. En una fase de limpieza ese módulo se moverá por completo
 * dentro de infraestructura.
 */
export class HttpProjectRepository implements IProjectRepository {
  searchProjects(params: AdminProjectSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminProjectSummary>> {
    return projectsApi.searchProjects(getAccessToken(), params, signal);
  }
  getProjectById(projectId: string, signal?: AbortSignal): Promise<AdminProjectDetail> {
    return projectsApi.getProjectById(getAccessToken(), projectId, signal);
  }
  changeProjectStatus(projectId: string, status: string, reason?: string): Promise<AdminProjectSummary> {
    return reason === undefined
      ? projectsApi.changeProjectStatus(getAccessToken(), projectId, status)
      : projectsApi.changeProjectStatus(getAccessToken(), projectId, status, reason);
  }
  createProject(payload: CreateProjectPayload): Promise<AdminProjectSummary> {
    return projectsApi.createProject(getAccessToken(), payload);
  }
  updateProject(projectId: string, payload: UpdateProjectPayload): Promise<AdminProjectSummary> {
    return projectsApi.updateProject(getAccessToken(), projectId, payload);
  }
  deleteProject(projectId: string): Promise<void> {
    return projectsApi.deleteProject(getAccessToken(), projectId);
  }
  listProjectStages(projectId: string, signal?: AbortSignal): Promise<AdminProjectStage[]> {
    return projectsApi.listProjectStages(getAccessToken(), projectId, signal);
  }
  async completeProjectStage(projectId: string, stageId: string): Promise<void> {
    await apiRequest<unknown>(`/v1/projects/${projectId}/stages/${stageId}/complete`, { method: 'PATCH', accessToken: getAccessToken() });
  }

  addProjectStage(projectId: string, payload: AddProjectStagePayload): Promise<AdminProjectStage> {
    return projectsApi.addProjectStage(getAccessToken(), projectId, payload);
  }
  listProjectDocuments(projectId: string, signal?: AbortSignal): Promise<ProjectDocument[]> {
    return projectsApi.listProjectDocuments(getAccessToken(), projectId, signal);
  }
  uploadProjectDocumentFile(projectId: string, file: File, documentType: string): Promise<ProjectDocument> {
    return projectsApi.uploadProjectDocumentFile(getAccessToken(), projectId, file, documentType);
  }
  deleteProjectDocument(projectId: string, documentId: string): Promise<void> {
    return projectsApi.deleteProjectDocument(getAccessToken(), projectId, documentId);
  }
  evaluateProject(projectId: string, payload: EvaluateProjectPayload): Promise<ProjectEvaluation> {
    return projectsApi.evaluateProject(getAccessToken(), projectId, payload);
  }
  listProjectEvaluations(projectId: string, signal?: AbortSignal): Promise<ProjectEvaluation[]> {
    return projectsApi.listProjectEvaluations(getAccessToken(), projectId, signal);
  }
  addProjectComment(projectId: string, payload: AddProjectCommentPayload): Promise<ProjectComment> {
    return projectsApi.addProjectComment(getAccessToken(), projectId, payload);
  }
  getProjectTeamCandidates(projectId: string, params: ProjectTeamCandidatesParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>> {
    return projectsApi.getProjectTeamCandidates(getAccessToken(), projectId, params, signal);
  }
  listProjectTimeline(projectId: string, signal?: AbortSignal): Promise<ProjectTimelineEvent[]> {
    return projectsApi.listProjectTimeline(getAccessToken(), projectId, signal);
  }
  listProjectKpis(projectId: string, signal?: AbortSignal): Promise<ProjectKpi[]> {
    return projectsApi.listProjectKpis(getAccessToken(), projectId, signal);
  }
  recordProjectKpi(projectId: string, payload: RecordProjectKpiPayload): Promise<ProjectKpi> {
    return projectsApi.recordProjectKpi(getAccessToken(), projectId, payload);
  }
  assignProjectMentor(projectId: string, mentorUserId: string): Promise<AdminProjectDetail> {
    return projectsApi.assignProjectMentor(getAccessToken(), projectId, mentorUserId);
  }
  addProjectMember(projectId: string, payload: AddMemberPayload): Promise<AdminProjectMember> {
    return projectsApi.addProjectMember(getAccessToken(), projectId, payload);
  }
  removeProjectMember(projectId: string, userId: string): Promise<void> {
    return projectsApi.removeProjectMember(getAccessToken(), projectId, userId);
  }

  getProjectMentoring(projectId: string, signal?: AbortSignal): Promise<ProjectMentoring> {
    return apiRequest<ProjectMentoring>(`/v1/projects/${projectId}/mentoring`, { method: 'GET', accessToken: getAccessToken(), signal });
  }

  addMentorFeedback(projectId: string, content: string): Promise<MentoringFeedback> {
    return apiRequest<MentoringFeedback>(`/v1/projects/${projectId}/mentoring/feedback`, {
      method: 'POST', accessToken: getAccessToken(), body: { content },
    });
  }
}
