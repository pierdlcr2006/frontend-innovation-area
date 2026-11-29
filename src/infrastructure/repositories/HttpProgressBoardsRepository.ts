import type { IProgressBoardsRepository } from '@application/ports/IProgressBoardsRepository';
import type { ProgressActivity, ProgressWorkspace } from '@domain/entities/kanban';
import { apiBlobRequest, apiRequest } from '@infrastructure/api/httpClient';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

function path(projectId: string) {
  return `/v1/projects/${encodeURIComponent(projectId)}/progress-boards`;
}

export class HttpProgressBoardsRepository implements IProgressBoardsRepository {
  load(projectId: string, signal?: AbortSignal) {
    return apiRequest<ProgressWorkspace>(path(projectId), {
      method: 'GET', signal, accessToken: useAuthStore.getState().session?.accessToken,
    });
  }

  save(projectId: string, workspace: ProgressWorkspace) {
    return apiRequest<ProgressWorkspace>(path(projectId), {
      method: 'PUT', body: workspace, accessToken: useAuthStore.getState().session?.accessToken,
    });
  }

  download(projectId: string, documentId: string) {
    return apiBlobRequest(`${path(projectId)}/attachments/${encodeURIComponent(documentId)}`, {
      method: 'GET', accessToken: useAuthStore.getState().session?.accessToken,
    });
  }

  activity(projectId: string, taskId: string, signal?: AbortSignal) {
    return apiRequest<ProgressActivity[]>(`${path(projectId)}/activity?${new URLSearchParams({ taskId })}`, {
      method: 'GET', signal, accessToken: useAuthStore.getState().session?.accessToken,
    });
  }
}
