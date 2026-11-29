// Entidades del agregado Proyecto (innovación).
export type AdminProjectSummary = {
  id: string;
  name: string;
  description?: string | null;
  executiveSummary?: string | null;
  innovationLineId?: string | null;
  status: string;
  visibility?: string | null;
  tags?: string[];
  campusCode?: string | null;
  careerCode?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminProjectMember = {
  id: string;
  userId: string;
  fullName: string;
  photoUrl?: string | null;
  email: string;
  role: string;
  active: boolean;
  joinedAt: string;
};

export type AdminProjectStage = {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  completed: boolean;
  orderIndex: number;
  completedAt?: string | null;
};

export type AdminProjectDetail = AdminProjectSummary & {
  description?: string | null;
  members: AdminProjectMember[];
  stages: AdminProjectStage[];
};

export type ProjectComment = {
  id: string;
  projectId: string;
  content: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

export type ProjectDocument = {
  id: string;
  feedbackId?: string | null;
  projectId?: string;
  name?: string;
  fileName: string;
  fileUrl: string;
  fileType?: string;
  contentType: string;
  size: number;
  documentType: string;
  uploadedBy: string;
  uploadedByName?: string;
  uploadedAt: string;
};

export type ProjectEvaluation = {
  id: string;
  projectId: string;
  score: number;
  feedback: string;
  evaluatedBy: string;
  evaluatedByName: string;
  evaluatedAt: string;
};

// Modelo de dominio que consume la UI de la línea de tiempo.
export type ProjectTimelineEvent = {
  id: string;
  projectId: string;
  eventType: string;
  eventDescription: string;
  metadata?: string | null;
  triggeredBy: string;
  triggeredByName: string;
  createdAt: string;
};

export type ProjectKpi = {
  id: string;
  projectId: string;
  name: string;
  targetValue: number;
  currentValue: number;
  recordedBy: string;
  recordedByName: string;
  recordedAt: string;
};

export type InnovationLine = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  active: boolean;
};

// ── Seguimiento de mentoría (S-13) ──
export type MentoringFeedback = {
  id: string;
  authorId: string;
  content: string;
  kind: 'GENERAL' | 'MENTOR_FEEDBACK' | string;
  createdAt: string;
  editedAt?: string | null;
  stageId?: string | null;
  attachments?: ProjectDocument[];
};

export type MentoringMember = {
  id: string;
  userId: string;
  role: string;
  active: boolean;
  joinedAt: string;
};

export type ProjectMentoring = {
  projectId: string;
  projectName: string;
  status: string;
  mentors: MentoringMember[];
  stages: AdminProjectStage[];
  feedback: MentoringFeedback[];
  updatedAt?: string | null;
};
