import type { IProgressBoardsRepository } from '@application/ports/IProgressBoardsRepository';
import type { ProgressWorkspace } from '@domain/entities/kanban';

export class LoadProgressBoards {
  private readonly repository: IProgressBoardsRepository;
  constructor(repository: IProgressBoardsRepository) { this.repository = repository; }
  execute(projectId: string, signal?: AbortSignal) { return this.repository.load(projectId, signal); }
}

export class SaveProgressBoards {
  private readonly repository: IProgressBoardsRepository;
  constructor(repository: IProgressBoardsRepository) { this.repository = repository; }
  execute(projectId: string, workspace: ProgressWorkspace) { return this.repository.save(projectId, workspace); }
}

export class ReadProgressActivity {
  private readonly repository: IProgressBoardsRepository;
  constructor(repository: IProgressBoardsRepository) { this.repository = repository; }
  execute(projectId: string, taskId: string, signal?: AbortSignal) { return this.repository.activity(projectId, taskId, signal); }
}

export class DownloadProgressAttachment {
  private readonly repository: IProgressBoardsRepository;
  constructor(repository: IProgressBoardsRepository) { this.repository = repository; }
  execute(projectId: string, documentId: string) { return this.repository.download(projectId, documentId); }
}
