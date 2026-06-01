// Barrel legado de tipos participant → fuente de verdad en dominio/shared.
// Permanecen aquí los DTOs de transporte (wire) que aún no migran a infraestructura.
export type { PageResponse } from '@shared/pagination';
export type { ProjectSearchParams } from '@domain/repositories/inputs';
export type {
  CertificateView,
  ParticipantProjectCard,
  ParticipantDashboardProject,
} from '@domain/entities/participant-project';

// ── DTOs de transporte (wire) — migran a infrastructure en una fase posterior ──
export type ProjectSummaryResponse = {
  id: string;
  name: string;
  executiveSummary?: string | null;
  innovationLineId?: string | null;
  status?: string | null;
  visibility?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  version?: number | null;
  tags?: string[] | null;
  createdBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type ProjectMemberResponse = {
  id: string;
  userId: string;
  role?: string | null;
  active?: boolean | null;
  joinedAt?: string | null;
  removedAt?: string | null;
};

export type ProjectStageResponse = {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  completed?: boolean | null;
  orderIndex?: number | null;
  createdBy?: string | null;
  createdAt?: string | null;
  completedAt?: string | null;
};

export type ProjectResponse = ProjectSummaryResponse & {
  description?: string | null;
  deleted?: boolean | null;
  updatedBy?: string | null;
  members?: ProjectMemberResponse[] | null;
  stages?: ProjectStageResponse[] | null;
};
