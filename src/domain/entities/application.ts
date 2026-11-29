// Entidades del agregado Postulaciones (project applications / proposal review).

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'OBSERVED'
  | 'PRE_SELECTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CONVERTED_TO_PROJECT';

export type ApplicationOriginType = 'OPEN_CALL' | 'TEACHER_REFERRAL' | 'CHALLENGE';

export type ApplicationSummary = {
  id: string;
  teamId?: string | null;
  title: string;
  originType: string;
  status: string;
  // Datos enriquecidos por el backend para listados e historial (pueden venir
  // ausentes en respuestas más antiguas del mismo shape, por eso son opcionales).
  eventName?: string | null;
  editionName?: string | null;
  callTitle?: string | null;
  callDescription?: string | null;
  challengeTitle?: string | null;
  applicantName?: string | null;
  eventEditionId?: string | null;
  callId?: string | null;
  challengeId?: string | null;
  innovationLineCode?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  applicantUserId?: string | null;
  teacherReferrerUserId?: string | null;
  memberCount: number;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string | null;
  // Acciones que la interfaz puede habilitar según el estado (VIEW, EDIT, WITHDRAW, ATTACH_DOCUMENT).
  availableActions?: string[];
};

export type ApplicationMember = {
  id: string;
  userId: string;
  createdAt: string;
};

export type ApplicationDocument = {
  id: string;
  fileName: string;
  fileUrl: string;
  contentType: string;
  fileSize: number;
  documentType?: string | null;
  uploadedBy: string;
  uploadedAt: string;
};

export type ApplicationReview = {
  id: string;
  reviewerId: string;
  decision: string;
  score?: number | null;
  comments?: string | null;
  reviewedAt: string;
};

export type ApplicationDetail = ApplicationSummary & {
  problem?: string | null;
  solution?: string | null;
  expectedImpact?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  members: ApplicationMember[];
  documents: ApplicationDocument[];
  reviews: ApplicationReview[];
};

export type ApplicationDocumentRequirement = {
  documentType: string;
  maxFileSizeBytes: number;
  allowedExtensions: string[];
  allowedContentTypes: string[];
};

// Reglas y contexto para construir y validar el formulario de postulación antes
// de enviarla (equipo máximo, formatos de documento admitidos y elegibilidad).
export type ApplicationRequirements = {
  eligible: boolean;
  blockingReasons: string[];
  originType: string;
  eventType: string;
  eventName: string;
  editionId: string;
  editionName: string;
  editionStartDate?: string | null;
  editionEndDate?: string | null;
  callId?: string | null;
  callTitle?: string | null;
  callDescription?: string | null;
  callStartDate?: string | null;
  callEndDate?: string | null;
  callRules?: string | null;
  callRequirements?: string | null;
  maxTeamSize?: number | null;
  challengeId?: string | null;
  challengeTitle?: string | null;
  challengeProblem?: string | null;
  challengeExpectedOutcome?: string | null;
  challengeSponsor?: string | null;
  innovationLineCode?: string | null;
  documentRequirements: ApplicationDocumentRequirement[];
};

// Equipo vinculado a una postulación (creado por el postulante).
export type ApplicationTeamLink = {
  applicationId: string;
  teamId: string;
  teamName: string;
};

export type ReferralDocumentFinding = {
  severity: 'ERROR' | 'MEJORA' | 'VERIFICAR';
  quote: string | null;
  issue: string;
  correction: string;
};

export type ReferralDocumentReview = {
  verdict: 'MAL' | 'NECESITA_MEJORA' | 'LISTO';
  summary: string;
  findings: ReferralDocumentFinding[];
  partial: boolean;
};

export type ApplicationChallengeOption = { id: string; title: string };
