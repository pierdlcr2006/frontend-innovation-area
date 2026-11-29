import type { MentorCandidate } from '@domain';
import { ApiClientError, apiRequest, getApiUrl } from './httpClient';
import type { MentorAssignment } from '@domain/entities/mentor';
import type {
  AdminProjectSummary,
  AdminProjectDetail,
  AdminProjectMember,
  AdminProjectStage,
  ProjectComment,
  ProjectDocument,
  ProjectEvaluation,
  ProjectTimelineEvent,
  ProjectKpi,
} from '@domain/entities/project';
import type { AdminTeamSummary } from '@domain/entities/team';
import type { PageResponse } from '@shared/pagination';
import type {
  AdminProjectSearchParams,
  CreateProjectPayload,
  UpdateProjectPayload,
  AddMemberPayload,
  ProjectDocumentMetadataPayload,
} from '@application/dtos';

// ── Wire DTO del endpoint /timeline (forma cruda del backend) ──
type ProjectTimelineActorDto = {
  id: string;
  fullName?: string | null;
  institutionalEmail?: string | null;
  userType?: string | null;
  campusCode?: string | null;
  photoUrl?: string | null;
};
type ProjectTimelineEventDto = {
  id: string;
  type?: string | null;
  description?: string | null;
  actorId?: string | null;
  actor?: ProjectTimelineActorDto | null;
  occurredAt?: string | null;
};

function toQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

// Adapter: mapea el DTO del endpoint /timeline al modelo de dominio que usa la UI.
function toProjectTimelineEvent(dto: ProjectTimelineEventDto, projectId: string): ProjectTimelineEvent {
  return {
    id: dto.id,
    projectId,
    eventType: dto.type ?? 'INFO',
    eventDescription: dto.description ?? 'Sin descripción',
    metadata: null,
    triggeredBy: dto.actorId ?? dto.actor?.id ?? '',
    triggeredByName: dto.actor?.fullName ?? 'Sistema',
    createdAt: dto.occurredAt ?? new Date().toISOString(),
  };
}

export function searchProjects(
  accessToken: string | null,
  params: AdminProjectSearchParams,
  signal?: AbortSignal,
): Promise<PageResponse<AdminProjectSummary>> {
  return apiRequest<PageResponse<AdminProjectSummary>>(`/v1/projects${toQueryString(params)}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function getProjectById(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(`/v1/projects/${projectId}`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function changeProjectStatus(
  accessToken: string | null,
  projectId: string,
  status: string,
  reason = 'Cambio de estado desde la consola de administración.',
): Promise<AdminProjectSummary> {
  return apiRequest<AdminProjectSummary>(`/v1/projects/${projectId}/status`, {
    method: 'PATCH',
    accessToken,
    body: { status, reason },
  });
}

export function listProjectStages(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProjectStage[]> {
  return apiRequest<AdminProjectStage[]>(`/v1/projects/${projectId}/stages`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function addProjectStage(
  accessToken: string | null,
  projectId: string,
  payload: { name: string; description?: string; startDate?: string; endDate?: string; orderIndex: number },
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(`/v1/projects/${projectId}/stages`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function listProjectDocuments(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectDocument[]> {
  return apiRequest<ProjectDocument[]>(`/v1/projects/${projectId}/documents`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
};

type ProjectDocumentMutationResponse = {
  documents?: ProjectDocument[];
};

async function parseDocumentMutationResponse(response: Response): Promise<ProjectDocumentMutationResponse> {
  const text = await response.text();
  if (!text) return { documents: [] };

  try {
    const payload = JSON.parse(text) as ApiEnvelope<ProjectDocumentMutationResponse> | ProjectDocumentMutationResponse;
    if ('data' in payload) {
      return payload.data ?? { documents: [] };
    }
    return payload;
  } catch {
    return { documents: [] };
  }
}

function getLatestProjectDocument(project: ProjectDocumentMutationResponse, status: number): ProjectDocument {
  const documents = project.documents ?? [];
  const latestDocument = documents.reduce<ProjectDocument | null>((latest, document) => {
    if (!latest) return document;
    return new Date(document.uploadedAt).getTime() > new Date(latest.uploadedAt).getTime() ? document : latest;
  }, null);

  if (!latestDocument) {
    throw new ApiClientError('El servidor no devolvió el documento registrado.', status);
  }

  return latestDocument;
}

export async function uploadProjectDocumentFile(
  accessToken: string | null,
  projectId: string,
  file: File,
  documentType: string,
): Promise<ProjectDocument> {
  const formData = new FormData();
  formData.append('file', file);

  const params = new URLSearchParams({ documentType });
  const response = await fetch(getApiUrl(`/v1/projects/${projectId}/documents/upload?${params.toString()}`), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: formData,
  });

  const payload = await parseDocumentMutationResponse(response);

  if (!response.ok) {
    throw new ApiClientError('No pudimos subir el archivo del proyecto.', response.status);
  }

  return getLatestProjectDocument(payload, response.status);
}

export async function registerProjectDocumentMetadata(
  accessToken: string | null,
  projectId: string,
  payload: ProjectDocumentMetadataPayload,
): Promise<ProjectDocument> {
  const project = await apiRequest<ProjectDocumentMutationResponse>(`/v1/projects/${projectId}/documents`, {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return getLatestProjectDocument(project, 200);
}

export function deleteProjectDocument(
  accessToken: string | null,
  projectId: string,
  documentId: string,
): Promise<void> {
  return apiRequest<void>(`/v1/projects/${projectId}/documents/${documentId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export function evaluateProject(
  accessToken: string | null,
  projectId: string,
  payload: { score: number; feedback: string },
): Promise<ProjectEvaluation> {
  return apiRequest<ProjectEvaluation>(`/v1/projects/${projectId}/evaluations`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function listProjectEvaluations(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectEvaluation[]> {
  return apiRequest<ProjectEvaluation[]>(`/v1/projects/${projectId}/evaluations`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function listProjectMembers(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<AdminProjectMember[]> {
  return apiRequest<AdminProjectMember[]>(`/v1/projects/${projectId}/members`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function listProjectComments(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectComment[]> {
  return apiRequest<ProjectComment[]>(`/v1/projects/${projectId}/comments`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function addProjectComment(
  accessToken: string | null,
  projectId: string,
  payload: { content: string },
): Promise<ProjectComment> {
  return apiRequest<ProjectComment>(`/v1/projects/${projectId}/comments`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function getProjectTeamCandidates(
  accessToken: string | null,
  projectId: string,
  params: { search?: string; campusCode?: string; tag?: string; page?: number; size?: number; sort?: string },
  signal?: AbortSignal,
): Promise<PageResponse<AdminTeamSummary>> {
  return apiRequest<PageResponse<AdminTeamSummary>>(
    `/v1/projects/${projectId}/team-candidates${toQueryString(params)}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  );
}

export async function listProjectTimeline(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectTimelineEvent[]> {
  const dtos = await apiRequest<ProjectTimelineEventDto[]>(`/v1/projects/${projectId}/timeline`, {
    method: 'GET',
    accessToken,
    signal,
  });
  return (dtos ?? []).map((dto) => toProjectTimelineEvent(dto, projectId));
}

export function listProjectKpis(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal,
): Promise<ProjectKpi[]> {
  return apiRequest<ProjectKpi[]>(`/v1/projects/${projectId}/kpis`, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function recordProjectKpi(
  accessToken: string | null,
  projectId: string,
  payload: { name: string; targetValue: number; currentValue: number },
): Promise<ProjectKpi> {
  return apiRequest<ProjectKpi>(`/v1/projects/${projectId}/kpis`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

function projectRequestBody({ cover, ...project }: CreateProjectPayload) {
  if (!cover) return project;
  const form = new FormData();
  form.append('project', new Blob([JSON.stringify(project)], { type: 'application/json' }));
  form.append('cover', cover);
  return form;
}

export function createProject(
  accessToken: string | null,
  payload: CreateProjectPayload,
): Promise<AdminProjectSummary> {
  return apiRequest<AdminProjectSummary>('/v1/projects', {
    method: 'POST',
    accessToken,
    body: projectRequestBody(payload),
  });
}

export function updateProject(
  accessToken: string | null,
  projectId: string,
  payload: UpdateProjectPayload,
): Promise<AdminProjectSummary> {
  return apiRequest<AdminProjectSummary>(`/v1/projects/${projectId}${payload.cover ? "/cover" : ""}`, {
    method: 'PUT',
    accessToken,
    body: projectRequestBody(payload),
  });
}

export function deleteProject(accessToken: string | null, projectId: string): Promise<void> {
  return apiRequest<void>(`/v1/projects/${projectId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export function searchMentorCandidates(
  accessToken: string | null,
  projectId: string,
  search: string,
  signal?: AbortSignal,
): Promise<MentorCandidate[]> {
  const query = new URLSearchParams({ search });
  return apiRequest<MentorCandidate[]>(`/v1/projects/${projectId}/mentor/candidates?${query}`, { accessToken, signal });
}

export function assignProjectMentor(
  accessToken: string | null,
  projectId: string,
  mentorUserId: string,
): Promise<MentorAssignment> {
  return apiRequest<MentorAssignment>(`/v1/projects/${projectId}/mentor`, {
    method: 'PUT',
    accessToken,
    body: { mentorId: mentorUserId },
  });
}

export function addProjectMember(
  accessToken: string | null,
  projectId: string,
  payload: AddMemberPayload,
): Promise<AdminProjectMember> {
  return apiRequest<AdminProjectMember>(`/v1/projects/${projectId}/members`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function removeProjectMember(
  accessToken: string | null,
  projectId: string,
  userId: string,
): Promise<void> {
  return apiRequest<void>(`/v1/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
    accessToken,
  });
}
