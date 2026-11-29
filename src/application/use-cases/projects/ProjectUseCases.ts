import type { MentorCandidate } from '@domain';
import type { MentoringFeedback, ProjectMentoring } from '@domain/entities/project';
import type { MentorAssignment } from '@domain/entities/mentor';
import type { StageFeedbackPayload } from '@application/dtos';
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

export class SearchProjects {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(params: AdminProjectSearchParams, signal?: AbortSignal): Promise<PageResponse<AdminProjectSummary>> {
    return this.repo.searchProjects(params, signal);
  }
}
export class GetProjectCover {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<Blob> {
    return this.repo.getCover(projectId, signal);
  }
}

export class GetProject {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<AdminProjectDetail> {
    return this.repo.getProjectById(projectId, signal);
  }
}
export class ChangeProjectStatus {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, status: string, reason?: string): Promise<AdminProjectSummary> {
    return this.repo.changeProjectStatus(projectId, status, reason);
  }
}
export class CreateProject {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(payload: CreateProjectPayload): Promise<AdminProjectSummary> {
    return this.repo.createProject(payload);
  }
}
export class UpdateProject {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: UpdateProjectPayload): Promise<AdminProjectSummary> {
    return this.repo.updateProject(projectId, payload);
  }
}
export class DeleteProject {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string): Promise<void> {
    return this.repo.deleteProject(projectId);
  }
}
export class ListProjectStages {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<AdminProjectStage[]> {
    return this.repo.listProjectStages(projectId, signal);
  }
}
export class CompleteProjectStage {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, stageId: string): Promise<void> {
    return this.repo.completeProjectStage(projectId, stageId);
  }
}

export class AddProjectStage {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: AddProjectStagePayload): Promise<AdminProjectStage> {
    return this.repo.addProjectStage(projectId, payload);
  }
}
export class DownloadProjectDocument {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(url: string, signal?: AbortSignal): Promise<Blob> {
    return this.repo.downloadProjectDocument(url, signal);
  }
}
export class ListProjectDocuments {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectDocument[]> {
    return this.repo.listProjectDocuments(projectId, signal);
  }
}
export class UploadProjectDocument {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, file: File, documentType: string): Promise<ProjectDocument> {
    return this.repo.uploadProjectDocumentFile(projectId, file, documentType);
  }
}
export class DeleteProjectDocument {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, documentId: string): Promise<void> {
    return this.repo.deleteProjectDocument(projectId, documentId);
  }
}
export class EvaluateProject {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: EvaluateProjectPayload): Promise<ProjectEvaluation> {
    return this.repo.evaluateProject(projectId, payload);
  }
}
export class ListProjectEvaluations {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectEvaluation[]> {
    return this.repo.listProjectEvaluations(projectId, signal);
  }
}
export class AddProjectComment {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: AddProjectCommentPayload): Promise<ProjectComment> {
    return this.repo.addProjectComment(projectId, payload);
  }
}
export class GetProjectTeamCandidates {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, params: ProjectTeamCandidatesParams, signal?: AbortSignal): Promise<PageResponse<AdminTeamSummary>> {
    return this.repo.getProjectTeamCandidates(projectId, params, signal);
  }
}
export class ListProjectTimeline {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectTimelineEvent[]> {
    return this.repo.listProjectTimeline(projectId, signal);
  }
}
export class ListProjectKpis {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectKpi[]> {
    return this.repo.listProjectKpis(projectId, signal);
  }
}
export class RecordProjectKpi {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: RecordProjectKpiPayload): Promise<ProjectKpi> {
    return this.repo.recordProjectKpi(projectId, payload);
  }
}
export class SearchMentorCandidates {
  private readonly repo: IProjectRepository;

  constructor(repo: IProjectRepository) { this.repo = repo; }

  execute(projectId: string, search: string, signal?: AbortSignal): Promise<MentorCandidate[]> {
    return this.repo.searchMentorCandidates(projectId, search, signal);
  }
}

export class AssignProjectMentor {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, mentorUserId: string): Promise<MentorAssignment> {
    return this.repo.assignProjectMentor(projectId, mentorUserId);
  }
}
export class AddProjectMember {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, payload: AddMemberPayload): Promise<AdminProjectMember> {
    return this.repo.addProjectMember(projectId, payload);
  }
}
export class RemoveProjectMember {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, userId: string): Promise<void> {
    return this.repo.removeProjectMember(projectId, userId);
  }
}

export class GetProjectMentoring {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectMentoring> {
    return this.repo.getProjectMentoring(projectId, signal);
  }
}

export class AddMentorFeedback {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, content: string): Promise<MentoringFeedback> {
    return this.repo.addMentorFeedback(projectId, content);
  }
}

export class EditMentorFeedback {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, feedbackId: string, content: string): Promise<MentoringFeedback> {
    return this.repo.editMentorFeedback(projectId, feedbackId, content);
  }
}

export class DeleteMentorFeedback {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, feedbackId: string): Promise<void> {
    return this.repo.deleteMentorFeedback(projectId, feedbackId);
  }
}

export class AddStageFeedback {
  private readonly repo: IProjectRepository;
  constructor(repo: IProjectRepository) { this.repo = repo; }
  execute(projectId: string, stageId: string, payload: StageFeedbackPayload): Promise<MentoringFeedback> {
    return this.repo.addStageFeedback(projectId, stageId, payload);
  }
}
