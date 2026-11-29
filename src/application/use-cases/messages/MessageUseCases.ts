import type { ProjectMessage, ProjectMessagePage } from '@domain/entities/message';
import type { IProjectMessageRepository } from '@application/ports/IProjectMessageRepository';
import type { ProjectMessagesParams } from '@application/dtos';

export class ListProjectMessages {
  private readonly repo: IProjectMessageRepository;
  constructor(repo: IProjectMessageRepository) { this.repo = repo; }
  execute(projectId: string, params: ProjectMessagesParams, signal?: AbortSignal): Promise<ProjectMessagePage> { return this.repo.list(projectId, params, signal); }
}

export class SendProjectMessage {
  private readonly repo: IProjectMessageRepository;
  constructor(repo: IProjectMessageRepository) { this.repo = repo; }
  execute(projectId: string, text: string, files?: File[]): Promise<ProjectMessage> { return this.repo.send(projectId, text, files); }
}

export class DownloadMessageAttachment {
  private readonly repo: IProjectMessageRepository;
  constructor(repo: IProjectMessageRepository) { this.repo = repo; }
  execute(downloadPath: string, signal?: AbortSignal): Promise<Blob> { return this.repo.downloadAttachment(downloadPath, signal); }
}
