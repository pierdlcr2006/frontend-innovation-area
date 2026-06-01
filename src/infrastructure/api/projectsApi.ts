import { ApiClientError, apiRequest, getApiUrl } from './httpClient';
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



function toQueryString(params: AdminProjectSearchParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

// ═══════════════════════════════════════════════════════
// REAL ENDPOINTS WITH LOCAL FALLBACK
// ═══════════════════════════════════════════════════════

export async function searchProjects(
  accessToken: string | null,
  params: AdminProjectSearchParams,
  signal?: AbortSignal
): Promise<PageResponse<AdminProjectSummary>> {
  if (!accessToken) {
    return mockSearchProjects(params);
  }
  try {
    return await apiRequest<PageResponse<AdminProjectSummary>>(`/v1/projects${toQueryString(params)}`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch (error) {
    console.warn("Backend offline. Utilizando datos de simulación local.", error);
    return mockSearchProjects(params);
  }
}

export async function getProjectById(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<AdminProjectDetail> {
  if (!accessToken) {
    return mockGetProjectById(projectId);
  }
  try {
    return await apiRequest<AdminProjectDetail>(`/v1/projects/${projectId}`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch (error) {
    console.warn(`Error cargando proyecto ${projectId}. Utilizando datos simulados.`, error);
    return mockGetProjectById(projectId);
  }
}

export async function changeProjectStatus(
  accessToken: string | null,
  projectId: string,
  status: string,
  reason = 'Cambio de estado desde la consola de administración.'
): Promise<AdminProjectSummary> {
  if (!accessToken) {
    const summary = mockProjects.find(p => p.id === projectId);
    if (!summary) throw new Error("Proyecto no encontrado");
    summary.status = status;
    summary.updatedAt = new Date().toISOString();
    
    // Add timeline event
    addMockTimelineEvent(projectId, 'ESTADO', reason);
    
    return { ...summary };
  }
  return apiRequest<AdminProjectSummary>(`/v1/projects/${projectId}/status`, {
    method: 'PATCH',
    accessToken,
    body: { status, reason },
  });
}


export async function listProjectStages(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<AdminProjectStage[]> {
  if (!accessToken) {
    return mockStages[projectId] || [];
  }
  try {
    return await apiRequest<AdminProjectStage[]>(`/v1/projects/${projectId}/stages`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockStages[projectId] || [];
  }
}

export async function addProjectStage(
  accessToken: string | null,
  projectId: string,
  payload: { name: string; description?: string; startDate?: string; endDate?: string; orderIndex: number }
): Promise<AdminProjectStage> {
  if (!accessToken) {
    const newStage: AdminProjectStage = {
      id: `s-mock-${Date.now()}`,
      name: payload.name,
      description: payload.description,
      startDate: payload.startDate || new Date().toISOString(),
      endDate: payload.endDate || new Date(Date.now() + 15 * 86400000).toISOString(),
      completed: false,
      orderIndex: payload.orderIndex,
    };
    if (!mockStages[projectId]) mockStages[projectId] = [];
    mockStages[projectId].push(newStage);
    mockStages[projectId].sort((a, b) => a.orderIndex - b.orderIndex);
    
    // Add timeline event
    addMockTimelineEvent(projectId, 'ROADMAP', `Hito añadido: "${payload.name}".`);

    return newStage;
  }
  return apiRequest<AdminProjectStage>(`/v1/projects/${projectId}/stages`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function listProjectDocuments(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectDocument[]> {
  if (!accessToken) {
    return mockDocuments[projectId] || [];
  }
  try {
    return await apiRequest<ProjectDocument[]>(`/v1/projects/${projectId}/documents`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockDocuments[projectId] || [];
  }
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

function createMockProjectDocument(projectId: string, payload: ProjectDocumentMetadataPayload): ProjectDocument {
  return {
    id: `doc-mock-${Date.now()}`,
    projectId,
    fileName: payload.fileName,
    name: payload.fileName,
    fileUrl: payload.fileUrl,
    fileType: payload.documentType,
    contentType: payload.contentType,
    size: payload.size,
    documentType: payload.documentType,
    uploadedBy: 'admin-1',
    uploadedByName: 'Administrador CDI',
    uploadedAt: new Date().toISOString(),
  };
}

function storeMockProjectDocument(projectId: string, document: ProjectDocument) {
  if (!mockDocuments[projectId]) mockDocuments[projectId] = [];
  mockDocuments[projectId].unshift(document);
  addMockTimelineEvent(projectId, 'DOCUMENTO', `Documento registrado: "${document.fileName}".`);
}

export async function uploadProjectDocumentFile(
  accessToken: string | null,
  projectId: string,
  file: File,
  documentType: string
): Promise<ProjectDocument> {
  const metadata: ProjectDocumentMetadataPayload = {
    fileName: file.name,
    fileUrl: '#',
    contentType: file.type || 'application/octet-stream',
    size: file.size,
    documentType,
  };

  if (!accessToken) {
    const document = createMockProjectDocument(projectId, metadata);
    storeMockProjectDocument(projectId, document);
    return document;
  }

  const formData = new FormData();
  formData.append('file', file);

  const params = new URLSearchParams({ documentType });
  const response = await fetch(getApiUrl(`/v1/projects/${projectId}/documents/upload?${params.toString()}`), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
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
  payload: ProjectDocumentMetadataPayload
): Promise<ProjectDocument> {
  if (!accessToken) {
    const document = createMockProjectDocument(projectId, payload);
    storeMockProjectDocument(projectId, document);
    return document;
  }

  const project = await apiRequest<ProjectDocumentMutationResponse>(`/v1/projects/${projectId}/documents`, {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return getLatestProjectDocument(project, 200);
}

export async function deleteProjectDocument(
  accessToken: string | null,
  projectId: string,
  documentId: string
): Promise<void> {
  if (!accessToken) {
    const documents = mockDocuments[projectId] || [];
    const document = documents.find((item) => item.id === documentId);
    mockDocuments[projectId] = documents.filter((item) => item.id !== documentId);
    if (document) {
      addMockTimelineEvent(projectId, 'DOCUMENTO', `Documento eliminado: "${document.fileName}".`);
    }
    return;
  }

  return apiRequest<void>(`/v1/projects/${projectId}/documents/${documentId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export async function evaluateProject(
  accessToken: string | null,
  projectId: string,
  payload: { score: number; feedback: string }
): Promise<ProjectEvaluation> {
  if (!accessToken) {
    const newEvaluation: ProjectEvaluation = {
      id: `eval-${Date.now()}`,
      projectId,
      score: payload.score,
      feedback: payload.feedback,
      evaluatedBy: 'admin-1',
      evaluatedByName: 'Administrador CDI',
      evaluatedAt: new Date().toISOString(),
    };
    if (!mockEvaluations[projectId]) mockEvaluations[projectId] = [];
    mockEvaluations[projectId].unshift(newEvaluation);

    // Add timeline event
    addMockTimelineEvent(projectId, 'EVALUACION', `Evaluación registrada con nota ${payload.score}.`);

    return newEvaluation;
  }
  return apiRequest<ProjectEvaluation>(`/v1/projects/${projectId}/evaluations`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function listProjectEvaluations(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectEvaluation[]> {
  if (!accessToken) {
    return mockEvaluations[projectId] || [];
  }
  try {
    return await apiRequest<ProjectEvaluation[]>(`/v1/projects/${projectId}/evaluations`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockEvaluations[projectId] || [];
  }
}

export async function listProjectMembers(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<AdminProjectMember[]> {
  if (!accessToken) {
    return mockMembers[projectId] || [];
  }
  try {
    return await apiRequest<AdminProjectMember[]>(`/v1/projects/${projectId}/members`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockMembers[projectId] || [];
  }
}

export async function listProjectComments(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectComment[]> {
  if (!accessToken) {
    return mockComments[projectId] || [];
  }
  try {
    return await apiRequest<ProjectComment[]>(`/v1/projects/${projectId}/comments`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockComments[projectId] || [];
  }
}

export async function addProjectComment(
  accessToken: string | null,
  projectId: string,
  payload: { content: string }
): Promise<ProjectComment> {
  if (!accessToken) {
    const newComment: ProjectComment = {
      id: `comm-${Date.now()}`,
      projectId,
      content: payload.content,
      createdBy: 'admin-1',
      createdByName: 'Administrador CDI',
      createdAt: new Date().toISOString(),
    };
    if (!mockComments[projectId]) mockComments[projectId] = [];
    mockComments[projectId].push(newComment);
    return newComment;
  }
  return apiRequest<ProjectComment>(`/v1/projects/${projectId}/comments`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function getProjectTeamCandidates(
  accessToken: string | null,
  projectId: string,
  params: { search?: string; campusCode?: string; tag?: string; page?: number; size?: number; sort?: string },
  signal?: AbortSignal
): Promise<PageResponse<AdminTeamSummary>> {
  if (!accessToken) {
    return {
      content: [
        {
          id: 'team-mock-1',
          name: 'Team 1 (Candidato)',
          description: 'Equipo especializado en el desarrollo de soluciones IoT y hardware.',
          campusCode: 'LIMA',
          status: 'ACTIVE',
          memberCount: 5,
          tags: ['IoT', 'Hardware'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'team-mock-2',
          name: 'Team 2 (Candidato)',
          description: 'Equipo enfocado en desarrollo de software y aplicaciones web de gran escala.',
          campusCode: 'AREQUIPA',
          status: 'ACTIVE',
          memberCount: 4,
          tags: ['Software', 'Web'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ],
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true
    };
  }

  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.set(key, String(value));
    }
  });
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

  return apiRequest<PageResponse<AdminTeamSummary>>(
    `/v1/projects/${projectId}/team-candidates${queryString}`,
    {
      method: 'GET',
      accessToken,
      signal,
    }
  );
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

export async function listProjectTimeline(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectTimelineEvent[]> {
  if (!accessToken) {
    return mockTimeline[projectId] || [];
  }
  try {
    const dtos = await apiRequest<ProjectTimelineEventDto[]>(`/v1/projects/${projectId}/timeline`, {
      method: 'GET',
      accessToken,
      signal,
    });
    return (dtos ?? []).map((dto) => toProjectTimelineEvent(dto, projectId));
  } catch {
    return mockTimeline[projectId] || [];
  }
}

export async function listProjectKpis(
  accessToken: string | null,
  projectId: string,
  signal?: AbortSignal
): Promise<ProjectKpi[]> {
  if (!accessToken) {
    return mockKpis[projectId] || [];
  }
  try {
    return await apiRequest<ProjectKpi[]>(`/v1/projects/${projectId}/kpis`, {
      method: 'GET',
      accessToken,
      signal,
    });
  } catch {
    return mockKpis[projectId] || [];
  }
}

export async function recordProjectKpi(
  accessToken: string | null,
  projectId: string,
  payload: { name: string; targetValue: number; currentValue: number }
): Promise<ProjectKpi> {
  if (!accessToken) {
    const newKpi: ProjectKpi = {
      id: `kpi-mock-${Date.now()}`,
      projectId,
      name: payload.name,
      targetValue: payload.targetValue,
      currentValue: payload.currentValue,
      recordedBy: 'admin-1',
      recordedByName: 'Administrador CDI',
      recordedAt: new Date().toISOString(),
    };
    if (!mockKpis[projectId]) mockKpis[projectId] = [];
    mockKpis[projectId].push(newKpi);

    // Add timeline event
    addMockTimelineEvent(projectId, 'KPI', `Nueva métrica KPI registrada: "${payload.name}".`);

    return newKpi;
  }
  return apiRequest<ProjectKpi>(`/v1/projects/${projectId}/kpis`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function createProject(
  accessToken: string | null,
  payload: CreateProjectPayload
): Promise<AdminProjectSummary> {
  if (!accessToken) {
    const newProj: AdminProjectSummary = {
      id: `proj-${Date.now()}`,
      name: payload.name,
      description: payload.description,
      executiveSummary: payload.executiveSummary || payload.description,
      innovationLineId: payload.innovationLineCode,
      status: 'DRAFT',
      visibility: payload.visibility || 'PUBLIC',
      campusCode: payload.campusCode,
      careerCode: payload.careerCode,
      startDate: payload.startDate,
      endDate: payload.endDate,
      createdBy: 'admin-1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockProjects.unshift(newProj);
    
    mockMembers[newProj.id] = [
      { id: `m-mock-${Date.now()}`, userId: 'admin-1', fullName: 'Administrador CDI', email: 'admin.cdi@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: new Date().toISOString() }
    ];
    mockStages[newProj.id] = [
      { id: `s-mock-1-${Date.now()}`, name: 'Inicio', description: payload.description, completed: false, orderIndex: 1, startDate: payload.startDate, endDate: payload.endDate }
    ];
    mockTimeline[newProj.id] = [
      { id: `t-mock-${Date.now()}`, projectId: newProj.id, eventType: 'REGISTRO', eventDescription: 'Proyecto creado por el Administrador.', triggeredBy: 'admin-1', triggeredByName: 'Administrador CDI', createdAt: new Date().toISOString() }
    ];
    mockKpis[newProj.id] = [];
    mockComments[newProj.id] = [];
    mockEvaluations[newProj.id] = [];
    mockDocuments[newProj.id] = [];

    return newProj;
  }
  return apiRequest<AdminProjectSummary>('/v1/projects', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function updateProject(
  accessToken: string | null,
  projectId: string,
  payload: UpdateProjectPayload
): Promise<AdminProjectSummary> {
  if (!accessToken) {
    const idx = mockProjects.findIndex(p => p.id === projectId);
    if (idx === -1) throw new Error("Proyecto no encontrado");
    
    const updatedProj: AdminProjectSummary = {
      ...mockProjects[idx],
      name: payload.name,
      description: payload.description,
      executiveSummary: payload.executiveSummary || payload.description,
      innovationLineId: payload.innovationLineCode,
      visibility: payload.visibility || 'PUBLIC',
      campusCode: payload.campusCode,
      careerCode: payload.careerCode,
      startDate: payload.startDate,
      endDate: payload.endDate,
      updatedAt: new Date().toISOString(),
    };
    
    mockProjects[idx] = updatedProj;
    
    // Add timeline event
    addMockTimelineEvent(projectId, 'EDICION', 'Proyecto editado por el Administrador.');
    
    return updatedProj;
  }
  return apiRequest<AdminProjectSummary>(`/v1/projects/${projectId}`, {
    method: 'PUT',
    accessToken,
    body: payload,
  });
}

export async function deleteProject(
  accessToken: string | null,
  projectId: string
): Promise<void> {
  if (!accessToken) {
    const idx = mockProjects.findIndex(p => p.id === projectId);
    if (idx !== -1) {
      mockProjects.splice(idx, 1);
    }
    return;
  }
  return apiRequest<void>(`/v1/projects/${projectId}`, {
    method: 'DELETE',
    accessToken,
  });
}

export async function assignProjectMentor(
  accessToken: string | null,
  projectId: string,
  mentorUserId: string
): Promise<AdminProjectDetail> {
  if (!accessToken) {
    const project = mockGetProjectById(projectId);
    const membersList = mockMembers[projectId] || [];
    const existingMentorIdx = membersList.findIndex(m => m.role === 'Mentor' || m.role === 'Asesor');
    
    const mentorName = mentorUserId === 'mentor-1' ? 'Dr. José Ramírez' : 'Ing. Ana María Rojas';
    const mentorEmail = mentorUserId === 'mentor-1' ? 'jose.ramirez@tecsup.edu.pe' : 'ana.rojas@tecsup.edu.pe';

    if (existingMentorIdx !== -1) {
      membersList[existingMentorIdx] = {
        ...membersList[existingMentorIdx],
        userId: mentorUserId,
        fullName: mentorName,
        email: mentorEmail,
        active: true
      };
    } else {
      membersList.push({
        id: `m-mentor-${Date.now()}`,
        userId: mentorUserId,
        fullName: mentorName,
        email: mentorEmail,
        role: 'Asesor',
        active: true,
        joinedAt: new Date().toISOString()
      });
    }
    
    mockMembers[projectId] = membersList;
    project.members = membersList;
    
    addMockTimelineEvent(projectId, 'ASESOR', `Asesor asignado: ${mentorName}.`);
    
    return project;
  }
  return apiRequest<AdminProjectDetail>(`/v1/projects/${projectId}/mentor`, {
    method: 'PUT',
    accessToken,
    body: { mentorUserId },
  });
}
export async function addProjectMember(
  accessToken: string | null,
  projectId: string,
  payload: AddMemberPayload
): Promise<AdminProjectMember> {
  if (!accessToken) {
    const newMember: AdminProjectMember = {
      id: `m-mock-${Date.now()}`,
      userId: `user-mock-${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email,
      role: payload.role,
      active: true,
      joinedAt: new Date().toISOString()
    };
    if (!mockMembers[projectId]) mockMembers[projectId] = [];
    mockMembers[projectId].push(newMember);
    
    addMockTimelineEvent(projectId, 'EQUIPO', `Integrante añadido: ${payload.fullName} (${payload.role}).`);
    
    return newMember;
  }
  return apiRequest<AdminProjectMember>(`/v1/projects/${projectId}/members`, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function removeProjectMember(
  accessToken: string | null,
  projectId: string,
  userId: string
): Promise<void> {
  if (!accessToken) {
    const membersList = mockMembers[projectId] || [];
    const member = membersList.find(m => m.userId === userId || m.id === userId);
    mockMembers[projectId] = membersList.filter(m => m.userId !== userId && m.id !== userId);
    
    if (member) {
      addMockTimelineEvent(projectId, 'EQUIPO', `Integrante removido: ${member.fullName}.`);
    }
    return;
  }
  return apiRequest<void>(`/v1/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
    accessToken,
  });
}

// ═══════════════════════════════════════════════════════
// OFFLINE MOCK SIMULATOR HELPERS
// ═══════════════════════════════════════════════════════

const mockProjects: AdminProjectSummary[] = [
  {
    id: 'proj-101',
    name: 'EcoTech 2024 - Riego Inteligente IoT',
    executiveSummary: 'Optimización automatizada del consumo de agua hídrica en parcelas agrícolas mediante sensores IoT inalámbricos.',
    innovationLineId: 'SUSTAINABILITY',
    status: 'INCUBATION',
    visibility: 'PUBLIC',
    campusCode: 'LIMA',
    careerCode: 'Diseño y Desarrollo de Software',
    createdBy: 'user-stud-1',
    startDate: '2026-03-01',
    endDate: '2026-06-05',
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-05-20T15:30:00Z',
  },
  {
    id: 'proj-102',
    name: 'BioFilter Sostenible Modular',
    executiveSummary: 'Filtro de purificación ecológica con capas biológicas activas acoplable a conductos comunales rústicos.',
    innovationLineId: 'SUSTAINABILITY',
    status: 'IN_REVIEW',
    visibility: 'PUBLIC',
    campusCode: 'AREQUIPA',
    careerCode: 'Tecnología Agrícola',
    createdBy: 'user-stud-2',
    startDate: '2026-04-10',
    endDate: '2026-06-05',
    createdAt: '2026-04-10T09:00:00Z',
    updatedAt: '2026-05-24T18:00:00Z',
  },
  {
    id: 'proj-103',
    name: 'SolarGrid campus inteligente',
    executiveSummary: 'Distribución balanceada de paneles de carga solar con control de almacenamiento híbrido en laboratorios.',
    innovationLineId: 'INDUSTRY_4_0',
    status: 'APPROVED',
    visibility: 'PUBLIC',
    campusCode: 'LIMA',
    careerCode: 'Electricidad Industrial',
    createdBy: 'user-stud-3',
    startDate: '2026-02-15',
    endDate: '2026-05-30',
    createdAt: '2026-02-15T08:00:00Z',
    updatedAt: '2026-05-18T12:00:00Z',
  },
  {
    id: 'proj-104',
    name: 'Prediagnóstico Inteligente Salud IA',
    executiveSummary: 'Clasificador de radiografías neumáticas empleando redes neuronales convolucionales de ejecución en navegador.',
    innovationLineId: 'EDTECH',
    status: 'DRAFT',
    visibility: 'PRIVATE',
    campusCode: 'LIMA',
    careerCode: 'Diseño y Desarrollo de Software',
    createdBy: 'user-stud-4',
    startDate: '2026-05-05',
    endDate: '2026-07-15',
    createdAt: '2026-05-05T14:00:00Z',
    updatedAt: '2026-05-10T16:45:00Z',
  },
  {
    id: 'proj-105',
    name: 'Drone Reforestador Forestal',
    executiveSummary: 'Dispersión dirigida de semillas encapsuladas mediante drones autopilotados guiados por mapas multiespectrales.',
    innovationLineId: 'INDUSTRY_4_0',
    status: 'INCUBATION',
    visibility: 'PUBLIC',
    campusCode: 'TRUJILLO',
    careerCode: 'Mecatrónica Industrial',
    createdBy: 'user-stud-5',
    startDate: '2026-01-20',
    endDate: '2026-04-30',
    createdAt: '2026-01-20T11:00:00Z',
    updatedAt: '2026-04-30T10:00:00Z',
  }
];

const mockMembers: Record<string, AdminProjectMember[]> = {
  'proj-101': [
    { id: 'm-1', userId: 'user-stud-1', fullName: 'Carlos Mendoza', email: 'carlos.mendoza@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: '2026-03-01T10:00:00Z' },
    { id: 'm-2', userId: 'user-stud-6', fullName: 'Ana Ortiz', email: 'ana.ortiz@tecsup.edu.pe', role: 'Co-líder', active: true, joinedAt: '2026-03-02T09:00:00Z' },
    { id: 'm-3', userId: 'user-stud-7', fullName: 'Luis Galdos', email: 'luis.galdos@tecsup.edu.pe', role: 'Integrante', active: true, joinedAt: '2026-03-05T11:30:00Z' }
  ],
  'proj-102': [
    { id: 'm-4', userId: 'user-stud-2', fullName: 'Sofía Valdivia', email: 'sofia.valdivia@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: '2026-04-10T09:00:00Z' },
    { id: 'm-5', userId: 'user-stud-8', fullName: 'Jorge Pinedo', email: 'jorge.pinedo@tecsup.edu.pe', role: 'Integrante', active: true, joinedAt: '2026-04-12T10:00:00Z' }
  ],
  'proj-103': [
    { id: 'm-6', userId: 'user-stud-3', fullName: 'Miguel Flores', email: 'miguel.flores@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: '2026-02-15T08:00:00Z' }
  ],
  'proj-104': [
    { id: 'm-7', userId: 'user-stud-4', fullName: 'Valeria Rojas', email: 'valeria.rojas@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: '2026-05-05T14:00:00Z' }
  ],
  'proj-105': [
    { id: 'm-8', userId: 'user-stud-5', fullName: 'Renzo Díaz', email: 'renzo.diaz@tecsup.edu.pe', role: 'Líder de Proyecto', active: true, joinedAt: '2026-01-20T11:00:00Z' }
  ]
};

const mockStages: Record<string, AdminProjectStage[]> = {
  'proj-101': [
    { id: 's-1', name: 'Diagnóstico e Investigación', description: 'Investigación preliminar de sensores e hidráulica de cultivos.', startDate: '2026-03-01T10:00:00Z', endDate: '2026-03-25T18:00:00Z', completed: true, orderIndex: 1, completedAt: '2026-03-24T15:00:00Z' },
    { id: 's-2', name: 'Diseño de Prototipo', description: 'Modelado CAD de la carcasa protectora y circuito impreso del nodo IoT.', startDate: '2026-03-26T09:00:00Z', endDate: '2026-04-20T18:00:00Z', completed: true, orderIndex: 2, completedAt: '2026-04-18T16:30:00Z' },
    { id: 's-3', name: 'Pruebas de Campo', description: 'Pruebas reales en invernaderos locales para calibración de sensores de humedad.', startDate: '2026-04-21T09:00:00Z', endDate: '2026-05-15T18:00:00Z', completed: false, orderIndex: 3 },
    { id: 's-4', name: 'Presentación de Resultados', description: 'Elaboración del paper de investigación y balance hídrico final.', startDate: '2026-05-16T09:00:00Z', endDate: '2026-06-05T18:00:00Z', completed: false, orderIndex: 4 }
  ],
  'proj-102': [
    { id: 's-5', name: 'Diseño Químico', description: 'Pruebas de adsorción de zeolitas con metales pesados.', startDate: '2026-04-10T09:00:00Z', endDate: '2026-05-10T18:00:00Z', completed: true, orderIndex: 1, completedAt: '2026-05-08T11:00:00Z' },
    { id: 's-6', name: 'Fabricación del Carcasa', description: 'Impresión 3D del filtro modular acoplable a cañerías estándar.', startDate: '2026-05-11T09:00:00Z', endDate: '2026-06-05T18:00:00Z', completed: false, orderIndex: 2 }
  ]
};

const mockComments: Record<string, ProjectComment[]> = {
  'proj-101': [
    { id: 'c-1', projectId: 'proj-101', content: 'Excelente avance en la calibración del sensor de humedad analógico. Recomendamos probar con suelos arcillosos.', createdBy: 'user-mentor-1', createdByName: 'Dr. José Ramírez', createdAt: '2026-03-20T14:22:00Z' },
    { id: 'c-2', projectId: 'proj-101', content: 'Muchas gracias por la sugerencia. Agregamos las curvas de calibración correspondientes.', createdBy: 'user-stud-1', createdByName: 'Carlos Mendoza', createdAt: '2026-03-21T09:10:00Z' }
  ]
};

const mockDocuments: Record<string, ProjectDocument[]> = {
  'proj-101': [
    { id: 'd-1', projectId: 'proj-101', fileName: 'Informe_Diagnostico_Inicial_V2.pdf', name: 'Informe_Diagnostico_Inicial_V2.pdf', fileUrl: '#', fileType: 'pdf', contentType: 'application/pdf', size: 1840000, documentType: 'pdf', uploadedBy: 'user-stud-1', uploadedByName: 'Carlos Mendoza', uploadedAt: '2026-03-24T14:00:00Z' },
    { id: 'd-2', projectId: 'proj-101', fileName: 'Planos_Carcasa_CAD_3D.zip', name: 'Planos_Carcasa_CAD_3D.zip', fileUrl: '#', fileType: 'zip', contentType: 'application/zip', size: 4280000, documentType: 'zip', uploadedBy: 'user-stud-6', uploadedByName: 'Ana Ortiz', uploadedAt: '2026-04-17T11:30:00Z' }
  ],
  'proj-102': [
    { id: 'd-3', projectId: 'proj-102', fileName: 'Ensayos_Adsorcion_Zeolita.pdf', name: 'Ensayos_Adsorcion_Zeolita.pdf', fileUrl: '#', fileType: 'pdf', contentType: 'application/pdf', size: 1120000, documentType: 'pdf', uploadedBy: 'user-stud-2', uploadedByName: 'Sofía Valdivia', uploadedAt: '2026-05-07T15:30:00Z' }
  ]
};

const mockEvaluations: Record<string, ProjectEvaluation[]> = {
  'proj-101': [
    { id: 'e-1', projectId: 'proj-101', score: 18.5, feedback: 'El informe de diagnóstico está muy completo. Muestra datos reales del problema y el modelado CAD detallado.', evaluatedBy: 'user-mentor-1', evaluatedByName: 'Dr. José Ramírez', evaluatedAt: '2026-03-25T16:00:00Z' }
  ]
};

const mockTimeline: Record<string, ProjectTimelineEvent[]> = {
  'proj-101': [
    { id: 't-1', projectId: 'proj-101', eventType: 'REGISTRO', eventDescription: 'Proyecto de innovación registrado formalmente en el sistema por el equipo.', triggeredBy: 'user-stud-1', triggeredByName: 'Carlos Mendoza', createdAt: '2026-03-01T10:00:00Z' },
    { id: 't-2', projectId: 'proj-101', eventType: 'DOCUMENTO', eventDescription: 'Se subió el documento de evidencias de la Etapa 1: "Informe_Diagnostico_Inicial_V2.pdf".', triggeredBy: 'user-stud-1', triggeredByName: 'Carlos Mendoza', createdAt: '2026-03-24T14:00:00Z' },
    { id: 't-3', projectId: 'proj-101', eventType: 'EVALUACION', eventDescription: 'El proyecto fue evaluado por el mentor asignado con una calificación de 18.5.', triggeredBy: 'user-mentor-1', triggeredByName: 'Dr. José Ramírez', createdAt: '2026-03-25T16:00:00Z' }
  ]
};

const mockKpis: Record<string, ProjectKpi[]> = {
  'proj-101': [
    { id: 'kpi-1', projectId: 'proj-101', name: 'Ahorro de Agua en Irnvernadero Test', targetValue: 35.0, currentValue: 28.5, recordedBy: 'user-mentor-1', recordedByName: 'Dr. José Ramírez', recordedAt: '2026-04-20T12:00:00Z' }
  ]
};

function mockSearchProjects(params: AdminProjectSearchParams): PageResponse<AdminProjectSummary> {
  let filtered = [...mockProjects];

  if (params.search) {
    const s = params.search.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(s) || p.executiveSummary?.toLowerCase().includes(s));
  }

  if (params.status && params.status !== 'ALL') {
    filtered = filtered.filter(p => p.status === params.status);
  }

  if (params.innovationLineCode && params.innovationLineCode !== 'ALL') {
    filtered = filtered.filter(p => p.innovationLineId === params.innovationLineCode);
  }

  if (params.campusCode && params.campusCode !== 'ALL') {
    filtered = filtered.filter(p => p.campusCode === params.campusCode);
  }

  const page = params.page ?? 0;
  const size = params.size ?? 10;
  const start = page * size;
  const end = start + size;
  const content = filtered.slice(start, end);

  return {
    content,
    page,
    size,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
    first: page === 0,
    last: end >= filtered.length
  };
}

function mockGetProjectById(projectId: string): AdminProjectDetail {
  const summary = mockProjects.find(p => p.id === projectId);
  if (!summary) throw new Error("Proyecto no encontrado");

  return {
    ...summary,
    description: summary.executiveSummary,
    members: mockMembers[projectId] || [],
    stages: mockStages[projectId] || []
  };
}

function addMockTimelineEvent(projectId: string, eventType: string, description: string) {
  if (!mockTimeline[projectId]) mockTimeline[projectId] = [];
  mockTimeline[projectId].unshift({
    id: `timeline-${Date.now()}`,
    projectId,
    eventType,
    eventDescription: description,
    triggeredBy: 'admin-1',
    triggeredByName: 'Administrador CDI',
    createdAt: new Date().toISOString()
  });
}
