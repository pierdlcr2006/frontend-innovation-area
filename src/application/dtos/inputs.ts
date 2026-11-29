// Inputs de comando/consulta que forman parte del contrato de los repositorios.
import type { UserStatus, UserType, UserProvider } from '@domain/value-objects/identity';
import type { TeamInvitationRole } from '@domain/value-objects/collaboration';
import type { DeliverableStatus } from '@domain';

// ── Users / Access ──
export type SearchUsersParams = {
  search?: string;
  userType?: string;
  status?: string;
  campusCode?: string;
  careerCode?: string;
  areaCode?: string;
  roleCode?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  institutionalEmail: string;
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
  campusCode?: string;
  careerCode?: string;
  areaCode?: string;
  userType: UserType;
  status?: UserStatus;
  provider?: UserProvider;
};

export type UpdateUserPayload = Omit<CreateUserPayload, 'institutionalEmail' | 'status' | 'provider'>;

export type AdminUserFormValues = CreateUserPayload & {
  roleCodes: string[];
};

// ── Projects ──
export type AdminProjectSearchParams = {
  search?: string;
  status?: string;
  innovationLineCode?: string;
  campusCode?: string;
  careerCode?: string;
  memberId?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type CreateProjectPayload = {
  cover?: File;
  name: string;
  description: string;
  executiveSummary?: string;
  innovationLineCode: string;
  campusCode: string;
  careerCode: string;
  startDate: string;
  endDate: string;
  visibility?: string;
  tags?: string[];
};

export type UpdateProjectPayload = CreateProjectPayload;

export type AddMemberPayload = {
  fullName: string;
  email: string;
  role: string;
};

export type ProjectDocumentMetadataPayload = {
  fileName: string;
  fileUrl: string;
  contentType: string;
  size: number;
  documentType: string;
};

// ── Innovation lines ──
export type CreateInnovationLinePayload = {
  code: string;
  name: string;
  description: string;
};

// ── Access roles ──
export type CreateRolePayload = {
  code: string;
  name: string;
  description?: string;
  permissions: string[];
};

export type UpdateRolePayload = {
  name: string;
  description?: string;
};

// ── Teams ──
export type AdminTeamSearchParams = {
  search?: string;
  campusCode?: string;
  status?: string;
  memberId?: string;
  projectId?: string;
  tag?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type CreateTeamPayload = {
  name: string;
  description: string;
  campusCode: string;
  tags: string[];
};

export type UpdateTeamPayload = CreateTeamPayload;

export type InviteTeamMemberPayload = {
  invitedUserId: string;
  role?: TeamInvitationRole;
  message?: string;
  expiresInDays?: number;
};

export type BulkInviteTeamMembersPayload = {
  sendEmail?: boolean;
  members: Array<{
    userId: string;
    role: TeamInvitationRole;
  }>;
  message?: string;
  expiresInDays?: number;
};

// ── Participant projects ──
export type ProjectSearchParams = {
  search?: string;
  status?: string;
  innovationLineCode?: string;
  campusCode?: string;
  careerCode?: string;
  ownerId?: string;
  memberId?: string;
  mentorId?: string;
  tag?: string;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  size?: number;
  sort?: string;
};

// ── Profile ──
export type UpdateProfilePayload = {
  firstName: string;
  lastName: string;
  personalEmail: string | null;
  phone: string | null;
  photoUrl: string | null;
  campusCode: string | null;
  careerCode: string | null;
  areaCode: string | null;
  userType: UserType;
};

// ── Auth ──
export type LoginCredentials = {
  email: string;
  password: string;
};

// Solicitud de recuperación: el backend responde de forma genérica (anti-enumeración).
export type ForgotPasswordInput = {
  email: string;
};

// Restablecimiento con el token recibido por correo.
export type ResetPasswordInput = {
  token: string;
  newPassword: string;
};

// ── MFA ──
export type MfaCodeInput = {
  code: string;
};

export type MfaChallengeInput = {
  challengeId: string;
  code: string;
};

// ── Eventos de innovación ──
export type CreateEventPayload = {
  type: string;
  name: string;
  description: string;
};

// El tipo del evento es inmutable una vez creado; no viaja en la actualización.
export type UpdateEventPayload = {
  name: string;
  description?: string;
  active: boolean;
};

export type CreateEventEditionPayload = {
  cover?: File;
  name: string;
  year: number;
  period: string;
  startDate: string;
  endDate: string;
  status: string;
};

// Solo se puede actualizar una edición mientras está en estado DRAFT; el estado
// se cambia por separado vía el endpoint de status.
export type UpdateEventEditionPayload = {
  cover?: File;
  name: string;
  year: number;
  period: string;
  startDate: string;
  endDate: string;
};

export type EventEditionSearchParams = {
  eventId?: string;
  eventType?: string;
  status?: string;
  period?: string;
  year?: number;
  activeOnly?: boolean;
  includePast?: boolean;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type SearchChallengesParams = {
  eventId?: string;
  editionId?: string;
  status?: string;
  period?: string;
  year?: number;
  activeOnly?: boolean;
  includePast?: boolean;
  innovationLineCode?: string;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export type SearchCallsParams = {
  eventId?: string;
  editionId?: string;
  eventType?: string;
  status?: string;
  period?: string;
  year?: number;
  activeOnly?: boolean;
  includePast?: boolean;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
};

// Crear convocatoria (call) y reto (challenge) de una edición.
export type CreateCallPayload = {
  cover?: File;
  title: string;
  startDate: string;
  endDate: string;
  description?: string;
  rules?: string;
  requirements?: string;
  maxTeamSize?: number;
};

// Edición de una convocatoria (PATCH .../calls/{callId}). En estado OPEN el
// backend solo permite mantener/extender endDate y mantener/aumentar maxTeamSize;
// startDate no puede cambiar. En DRAFT se puede editar todo. CLOSED/ARCHIVED no editable.
export type UpdateCallPayload = {
  cover?: File;
  title: string;
  startDate: string;
  endDate: string;
  description?: string;
  rules?: string;
  requirements?: string;
  maxTeamSize?: number;
};

export type CreateChallengePayload = {
  title: string;
  problemStatement: string;
  description?: string;
  expectedOutcome?: string;
  sponsor?: string;
  innovationLineCode?: string;
};

// Convocatorias públicas visibles al participante (GET /v1/event-editions/public).
export type PublicEventEditionSearchParams = {
  eventType?: string;
  period?: string;
  year?: number;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
};

// ── Postulaciones (project applications) ──
export type ApplicationSearchParams = {
  q?: string;
  status?: string;
  originType?: string;
  eventEditionId?: string;
  callId?: string;
  challengeId?: string;
  campusCode?: string;
  innovationLineCode?: string;
  page?: number;
  size?: number;
};

export type ReviewApplicationInput = {
  decision: string;
  score?: number;
  comments?: string;
};

export type CreateApplicationPayload = {
  title: string;
  solution: string;
  originType: string;
  campusCode: string;
  problem?: string;
  expectedImpact?: string;
  innovationLineCode?: string;
  careerCode?: string;
  eventEditionId?: string;
  callId?: string;
  challengeId?: string;
};

export type UploadApplicationDocumentInput = {
  file: File;
  documentType?: string;
};

// Postulación a una edición (Pitch Competition open-call / Innovation Challenge).
// Multipart: parte JSON `application` + parte `file`. `members` son userIds de
// integrantes adicionales (el postulante se agrega automáticamente en backend).
export type SubmitEditionApplicationInput = {
  teamId?: string;
  challengeId?: string;
  title: string;
  solution: string;
  campusCode: string;
  problem?: string;
  expectedImpact?: string;
  careerCode?: string;
  members?: string[];
  file: File;
};

// Edición de una postulación propia mientras está SUBMITTED (PATCH JSON).
// `file` queda preparado para cuando el endpoint soporte reemplazar el documento;
// hoy no se envía.
export type UpdateApplicationInput = {
  title: string;
  solution: string;
  campusCode: string;
  problem?: string;
  expectedImpact?: string;
  careerCode?: string;
  members?: string[];
  file?: File;
};

// Historial paginado de mis postulaciones (GET /v1/applications/me/history).
export type ApplicationHistoryParams = {
  status?: string;
  page?: number;
  size?: number;
};

// Consulta de requisitos antes de postular (GET .../applications/requirements).
export type ApplicationRequirementsParams = {
  originType: string;
  callId?: string;
  challengeId?: string;
};

// Búsqueda de integrantes elegibles para una edición.
export type MemberCandidateSearchParams = {
  q?: string;
  campusCode?: string;
  careerCode?: string;
  page?: number;
  size?: number;
  sort?: string;
};

// ── Project Intelligence (chat RAG) ──
export type StartChatSessionInput = {
  title?: string;
};

export type StreamChatInput = {
  question: string;
  applicationId?: string;
  campusCode?: string;
};

// ── Notificaciones (S-15) ──
export type NotificationListParams = {
  read?: boolean;
  page?: number;
  size?: number;
};

// ── Reportes (S-14) ──
export type ReportFilterParams = {
  from?: string;
  to?: string;
  campusCode?: string;
  status?: string;
};

export type ReportExportFormat = 'PDF' | 'XLSX';

export type CreateReportSchedulePayload = ReportFilterParams & {
  type: string;
  format: ReportExportFormat;
  cron: string;
  timeZone: string;
};

// ── Docente (mentor): sesiones y feedback ──
export type ScheduleMentorSessionPayload = {
  startsAt: string;
  durationMinutes: number;
  modality: string;
  meetingUrl?: string;
  agenda: string;
};

export type UpdateMentorSessionPayload = Partial<ScheduleMentorSessionPayload> & {
  status?: string;
  attendeeIds?: string[];
  minutesText?: string;
  agreements?: string;
  attendeeNotes?: string;
  commitments?: string;
  followUpDate?: string;
};

export type MentorSessionRangeParams = { from?: string; to?: string };
export type MentorSessionPageQuery = MentorSessionRangeParams & {
  q?: string;
  status?: string;
  containing?: string;
  page: number;
  size: number;
};

export type StageFeedbackPayload = { content: string; files?: File[] };

// ── Equipos: historial y agrupación (S-10/S-11) ──
export type TeamTimelineParams = {
  type?: string;
  page?: number;
  size?: number;
};

export type GroupingSuggestionParams = {
  careerCode?: string;
  areaCode?: string;
  limit?: number;
};

// ── Líneas de innovación (S-10) ──
export type UpdateInnovationLinePayload = {
  name: string;
  description: string;
  active?: boolean;
};

// ── Entregables y evaluación con rúbrica ──
export type EvaluateDeliverablePayload = {
  rubricId: string;
  decision: 'APPROVED' | 'CHANGES_REQUESTED';
  generalComment: string;
  criteria: Array<{ criterionId: string; score: number; comment?: string }>;
};

export type DeliverableFilters = { q?: string; status?: DeliverableStatus };
export type DeliverablePageQuery = DeliverableFilters & { page?: number; size?: number; containing?: string };
export type MyEvaluationsParams = { projectId?: string; page?: number; size?: number };

// ── Chat del proyecto ──
export type ProjectMessagesParams = { afterId?: string; limit?: number };

export type MentorAssignmentPageQuery = { q?: string; status?: string; assignmentId?: string; page: number; size: number };

export type MentorProjectPageQuery = { q?: string; status?: string; page: number; size: number };
