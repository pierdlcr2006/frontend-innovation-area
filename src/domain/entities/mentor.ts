// Entidades del perfil docente (mentor): asignaciones, resumen de proyectos, dashboard y sesiones de asesoría.

export type MentorAssignmentStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'SUPERSEDED';

export type MentorAssignment = {
  id: string;
  projectId: string;
  projectName: string;
  mentorId: string;
  assignedBy: string;
  status: MentorAssignmentStatus | string;
  assignedAt: string;
  respondedAt?: string | null;
};

export type MentorProjectOverview = {
  projectId: string;
  projectName: string;
  status: string;
  completedPercentage: number;
  totalStages: number;
  completedStages: number;
  overdueStages: number;
  upcomingStages: number;
  nextDueDate?: string | null;
  lastFeedback?: string | null;
  lastFeedbackAt?: string | null;
  teamId?: string | null;
  teamName?: string | null;
  updatedAt?: string | null;
};

export type MentorDashboard = {
  activeProjects: number;
  upcomingDeliveries: Array<{ projectId: string; projectName: string; nextDueDate?: string | null; upcomingStages: number }>;
  alerts: Array<{ projectId: string; projectName: string; overdueStages: number }>;
  upcomingSessions: number | null;
  pendingEvaluations: number | null;
  unavailableMetrics: string[];
  work: MentorDashboardWork;
};

export type MentorDashboardMilestone = {
  id: string;
  projectId: string;
  projectName: string;
  stageName: string;
  dueDate: string;
};

export type MentorDashboardWork = {
  nextSession: { id: string; projectId: string; projectName: string; startsAt: string; modality: string } | null;
  pendingEvaluation: { id: string; projectId: string; projectName: string; stageName: string; submittedAt: string | null } | null;
  pendingInvitation: { id: string; projectName: string } | null;
  overdueMilestone: MentorDashboardMilestone | null;
  upcomingMilestones: MentorDashboardMilestone[];
};

export type MentorSessionModality = 'ONLINE' | 'IN_PERSON' | 'HYBRID';
export type MentorSessionStatus = 'SCHEDULED' | 'DONE' | 'CANCELLED';

export type MentorSession = {
  id: string;
  projectId: string;
  mentorId: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  modality: MentorSessionModality | string;
  meetingUrl?: string | null;
  agenda: string;
  status: MentorSessionStatus | string;
  attendeeIds: string[];
  minutesText?: string | null;
  attendeeNotes?: string | null;
  commitments?: string | null;
  followUpDate?: string | null;
  agreements?: string | null;
  minutesDocumentId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MentorSessionRow = { session: MentorSession; projectName: string };

export type MentorAlertType = 'OVERDUE_STAGE' | 'NO_PROGRESS' | 'NO_FEEDBACK';
export type MentorAlertSeverity = 'HIGH' | 'MEDIUM' | 'LOW';

export type MentorAlert = {
  projectId: string;
  projectName: string;
  type: MentorAlertType | string;
  severity: MentorAlertSeverity | string;
  days: number;
  message: string;
};

export type MentorCandidate = {
  id: string;
  fullName: string;
  institutionalEmail: string;
};
