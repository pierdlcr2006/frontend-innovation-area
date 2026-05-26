import projectImageFallback from '../../../assets/hero.png';
import type { CurrentUser } from '../../auth/types';
import type {
  ProjectMemberResponse,
  ProjectResponse,
  ProjectStageResponse,
  ProjectSummaryResponse,
} from '../types';
import type { DeliverableDetail, MyTeamProject, ProjectData, SchedulePhase, TeamMember } from '../../../lib/mockData';

export type ParticipantProjectCard = {
  id: string;
  title: string;
  code: string;
  image: string;
  progress: number;
  status: string;
  statusVariant: 'success' | 'warning' | 'info' | 'neutral';
  deadline: string;
  tasksCount: number;
  messagesCount: number;
  team: Array<{ name: string; avatar: string }>;
};

export type ParticipantDashboardProject = {
  id: string;
  title: string;
  stage: string;
  progress: number;
  phase: string;
  image: string;
  mentor: {
    name: string;
    avatar: string;
    online: boolean;
  };
};

const statusLabels: Record<string, string> = {
  DRAFT: 'Borrador',
  SUBMITTED: 'Presentado',
  IN_REVIEW: 'En revisión',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  INCUBATION: 'En incubación',
  COMPLETED: 'Completado',
  ARCHIVED: 'Archivado',
  
  // Legacy / fallback compatibility
  ACTIVE: 'En incubación',
  REVIEW: 'En revisión',
  FINISHED: 'Completado',
  PAUSED: 'En incubación',
};

const roleLabels: Record<string, string> = {
  OWNER: 'Líder de Proyecto',
  CO_OWNER: 'Co-líder',
  MEMBER: 'Integrante',
  MENTOR: 'Mentor',
  REVIEWER: 'Revisor',
  OBSERVER: 'Observador',
};

function normalizeCode(value?: string | null): string {
  return value?.trim().toUpperCase() ?? '';
}

function labelFromStatus(status?: string | null): string {
  const code = normalizeCode(status);
  return statusLabels[code] ?? (code ? code.replaceAll('_', ' ') : 'Sin estado');
}

function variantFromStatus(status?: string | null): ParticipantProjectCard['statusVariant'] {
  const code = normalizeCode(status);

  if (['COMPLETED', 'FINISHED', 'APPROVED'].includes(code)) return 'success';
  if (['SUBMITTED', 'IN_REVIEW', 'REVIEW', 'REJECTED', 'DRAFT'].includes(code)) return 'warning';
  if (['INCUBATION', 'ACTIVE'].includes(code)) return 'info';
  return 'neutral';
}

function progressFromStatus(status?: string | null): number {
  const code = normalizeCode(status);

  if (['COMPLETED', 'FINISHED', 'APPROVED'].includes(code)) return 100;
  if (['INCUBATION', 'ACTIVE'].includes(code)) return 60;
  if (['SUBMITTED', 'IN_REVIEW', 'REVIEW'].includes(code)) return 85;
  if (code === 'DRAFT') return 15;
  return 0;
}

function progressFromStages(stages?: ProjectStageResponse[] | null, status?: string | null): number {
  if (!stages?.length) return progressFromStatus(status);

  const completed = stages.filter((stage) => stage.completed).length;
  return Math.round((completed / stages.length) * 100);
}

function formatDisplayDate(value?: string | null): string {
  if (!value) return 'Sin fecha';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function shortUserId(value?: string | null): string {
  return value ? value.slice(0, 8).toUpperCase() : 'USUARIO';
}

function getMemberName(userId?: string | null, currentUser?: CurrentUser | null): string {
  if (userId && currentUser?.id === userId) return currentUser.fullName;
  return `Usuario ${shortUserId(userId)}`;
}

function getMemberEmail(userId?: string | null, currentUser?: CurrentUser | null): string {
  if (userId && currentUser?.id === userId) return currentUser.email;
  return userId ? `ID ${userId}` : 'Sin identificador';
}

function mapProjectMember(member: ProjectMemberResponse, currentUser?: CurrentUser | null): TeamMember {
  const role = normalizeCode(member.role);
  const userName = getMemberName(member.userId, currentUser);

  return {
    id: member.userId,
    name: userName,
    role: roleLabels[role] ?? (role.replaceAll('_', ' ') || 'Integrante'),
    email: getMemberEmail(member.userId, currentUser),
    avatar: '',
    isLeader: ['OWNER', 'CO_OWNER'].includes(role),
  };
}

function stageToDeliverable(stage: ProjectStageResponse): DeliverableDetail {
  const isCompleted = Boolean(stage.completed);
  const hasExpired = stage.endDate ? new Date(stage.endDate).getTime() < Date.now() : false;

  return {
    id: stage.id,
    title: stage.name,
    info: `${isCompleted ? 'Completado' : 'Etapa'} · ${formatDisplayDate(stage.endDate)}`,
    status: isCompleted ? 'delivered' : hasExpired ? 'pending' : 'upcoming',
    description: stage.description ?? 'Etapa registrada en el cronograma del proyecto.',
    steps: [
      'Revisar los criterios de la etapa',
      'Preparar evidencias del avance',
      'Adjuntar documentos desde archivos del proyecto',
    ],
    advisor: {
      name: 'Equipo CDI',
      role: 'Seguimiento institucional',
      avatar: '',
    },
  };
}

export function toProjectCard(project: ProjectSummaryResponse): ParticipantProjectCard {
  const title = project.name || 'Proyecto sin nombre';

  return {
    id: project.id,
    title,
    code: [project.campusCode, project.careerCode, project.innovationLineId].filter(Boolean).join(' · ') || 'Proyecto CDI',
    image: projectImageFallback,
    progress: progressFromStatus(project.status),
    status: labelFromStatus(project.status),
    statusVariant: variantFromStatus(project.status),
    deadline: `Actualizado ${formatDisplayDate(project.updatedAt ?? project.createdAt)}`,
    tasksCount: 0,
    messagesCount: 0,
    team: [],
  };
}

export function toDashboardProject(project: ProjectSummaryResponse): ParticipantDashboardProject {
  return {
    id: project.id,
    title: project.name || 'Proyecto sin nombre',
    stage: labelFromStatus(project.status),
    progress: progressFromStatus(project.status),
    phase: project.innovationLineId ?? project.careerCode ?? 'Innovación',
    image: projectImageFallback,
    mentor: {
      name: 'Equipo CDI',
      avatar: '',
      online: true,
    },
  };
}

export function toProjectSelection(project: ProjectSummaryResponse): MyTeamProject {
  return {
    id: project.id,
    title: project.name || 'Proyecto sin nombre',
    area: project.innovationLineId ?? project.campusCode ?? 'Innovación',
    image: projectImageFallback,
  };
}

export function toProjectDetail(project: ProjectResponse, currentUser?: CurrentUser | null): ProjectData {
  const sortedStages = [...(project.stages ?? [])].sort((left, right) => (left.orderIndex ?? 0) - (right.orderIndex ?? 0));

  return {
    id: project.id,
    title: project.name || 'Proyecto sin nombre',
    subtitle: [project.innovationLineId, project.campusCode, project.careerCode].filter(Boolean).join(' · ') || 'Proyecto de innovación CDI',
    image: projectImageFallback,
    progress: progressFromStages(sortedStages, project.status),
    milestones: sortedStages.map((stage) => ({
      id: stage.id,
      label: stage.name,
      date: formatDisplayDate(stage.endDate ?? stage.startDate),
      status: stage.completed ? 'completed' : 'upcoming',
    })),
    deliverables: sortedStages.map(stageToDeliverable),
    team: (project.members ?? []).filter((member) => member.active !== false).map((member) => mapProjectMember(member, currentUser)),
  };
}

export function toSchedulePhases(project: ProjectResponse): SchedulePhase[] {
  const stages = [...(project.stages ?? [])].sort((left, right) => (left.orderIndex ?? 0) - (right.orderIndex ?? 0));

  return stages.map((stage, index) => ({
    id: stage.id,
    title: stage.name,
    startDate: stage.startDate ?? project.createdAt ?? new Date().toISOString(),
    endDate: stage.endDate ?? project.updatedAt ?? new Date().toISOString(),
    color: index % 2 === 0 ? 'var(--color-brand-500)' : 'var(--color-accent-500)',
    milestones: [
      {
        id: stage.id,
        title: stage.name,
        date: stage.endDate ?? stage.startDate ?? new Date().toISOString(),
        status: stage.completed ? 'completed' : 'pending',
        description: stage.description ?? 'Hito registrado desde Innovation Projects.',
        comments: [],
      },
    ],
  }));
}
