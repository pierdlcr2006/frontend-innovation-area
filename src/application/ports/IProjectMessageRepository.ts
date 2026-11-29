import type { ProjectMessage, ProjectMessagePage } from '@domain/entities/message';
import type { ProjectMessagesParams } from '@application/dtos';

export interface IProjectMessageRepository {
  list(projectId: string, params: ProjectMessagesParams, signal?: AbortSignal): Promise<ProjectMessagePage>;
  send(projectId: string, text: string, files?: File[]): Promise<ProjectMessage>;
  downloadAttachment(downloadPath: string, signal?: AbortSignal): Promise<Blob>;
}
