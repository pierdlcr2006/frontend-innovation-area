import type { ProgressActivity, ProgressWorkspace } from '@domain/entities/kanban';

export interface IProgressBoardsRepository {
  load(projectId: string, signal?: AbortSignal): Promise<ProgressWorkspace>;
  save(projectId: string, workspace: ProgressWorkspace): Promise<ProgressWorkspace>;
  download(projectId: string, documentId: string): Promise<Blob>;
  activity(projectId: string, taskId: string, signal?: AbortSignal): Promise<ProgressActivity[]>;
}
