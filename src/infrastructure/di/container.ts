import { ListCertificates, DownloadCertificate, DownloadCertificates } from '@application/use-cases/certificates/CertificateUseCases';
import { HttpCertificateRepository } from '@infrastructure/repositories/HttpCertificateRepository';
import { HttpProgressBoardsRepository } from '@infrastructure/repositories/HttpProgressBoardsRepository';
import { LoadProgressBoards, SaveProgressBoards, ReadProgressActivity, DownloadProgressAttachment } from '@application/use-cases/progress/ProgressBoardUseCases';
import {
  ApproveApplicantAccess, GetMyApplicantAccess, ListPendingApplicantAccess, RejectApplicantAccess, RequestApplicantAccess,
} from '@application/use-cases/applicant-access/ApplicantAccessUseCases';
import { HttpApplicantAccessRepository } from '@infrastructure/repositories/HttpApplicantAccessRepository';
/**
 * Composition root (raíz de composición).
 *
 * Único lugar donde se instancian las implementaciones concretas de los
 * repositorios y los casos de uso de aplicación. La capa de presentación
 * obtiene los casos de uso desde aquí (`container.<dominio>.<caso>.execute()`);
 * nunca instancia infraestructura ni repositorios por su cuenta.
 *
 * A medida que se migran los dominios se añaden aquí sus repositorios y casos
 * de uso, manteniendo la regla de dependencias hacia adentro.
 */
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import { HttpProfileRepository } from '@infrastructure/repositories/HttpProfileRepository';
import { HttpInnovationLineRepository } from '@infrastructure/repositories/HttpInnovationLineRepository';
import { HttpUserRepository } from '@infrastructure/repositories/HttpUserRepository';
import { HttpAccessRepository } from '@infrastructure/repositories/HttpAccessRepository';
import { HttpTeamRepository } from '@infrastructure/repositories/HttpTeamRepository';
import { HttpProjectRepository } from '@infrastructure/repositories/HttpProjectRepository';
import { HttpEventRepository } from '@infrastructure/repositories/HttpEventRepository';
import { HttpIntelligenceRepository } from '@infrastructure/repositories/HttpIntelligenceRepository';
import { HttpApplicationRepository } from '@infrastructure/repositories/HttpApplicationRepository';
import { HttpUserImportRepository } from '@infrastructure/repositories/HttpUserImportRepository';

import {
  AuthenticateUser,
  RefreshSession,
  ExchangeOAuthCode,
  LogoutUser,
  GetCurrentUser,
  GetGoogleOAuthUrl,
  RequestPasswordReset,
  ResetPassword,
} from '@application/use-cases/auth/AuthUseCases';
import {
  GetMfaStatus,
  SetupMfa,
  VerifyMfaSetup,
  RegenerateRecoveryCodes,
  DisableMfa,
  VerifyMfaChallenge,
} from '@application/use-cases/auth/MfaUseCases';
import { GetProfile, UpdateProfile } from '@application/use-cases/profile/ProfileUseCases';
import {
  ListInnovationLines,
  CreateInnovationLine,
} from '@application/use-cases/innovation-lines/InnovationLineUseCases';
import {
  SearchUsers,
  GetUserDetail,
  CreateUser,
  UpdateUser,
  ChangeUserStatus,
  AssignUserRole,
  RemoveUserRole,
  ListUserRoles,
  SyncUserRoles,
} from '@application/use-cases/users/UserUseCases';
import {
  ListAccessRoles,
  GetAccessRole,
  ListAccessPermissions,
  UpdateRolePermissions,
  CreateRole,
  UpdateRole,
} from '@application/use-cases/users/AccessUseCases';
import {
  SearchTeams,
  GetTeam,
  CreateTeam,
  UpdateTeam,
  DeleteTeam,
  ListTeamProjects,
  LinkTeamProject,
  UnlinkTeamProject,
  ListTeamInvitations,
  SearchInvitationCandidates,
  ListTeamMembers,
  UpdateTeamMemberRole,
  RemoveTeamMember,
  InviteTeamMembersBulk,
  CancelTeamInvitation,
  GetTeamActivity,
} from '@application/use-cases/teams/TeamUseCases';
import {
  SearchProjects,
  GetProject,
  GetProjectCover,
  ChangeProjectStatus,
  CreateProject,
  UpdateProject,
  DeleteProject,
  ListProjectStages,
  AddProjectStage,
  CompleteProjectStage,
  ListProjectDocuments,
  DownloadProjectDocument,
  UploadProjectDocument,
  DeleteProjectDocument,
  EvaluateProject,
  ListProjectEvaluations,
  AddProjectComment,
  GetProjectTeamCandidates,
  ListProjectTimeline,
  ListProjectKpis,
  RecordProjectKpi,
  AssignProjectMentor,
  SearchMentorCandidates,
  AddProjectMember,
  RemoveProjectMember,
} from '@application/use-cases/projects/ProjectUseCases';
import {
  ListEvents,
  CreateEvent,
  UpdateEvent,
  SearchEventEditions,
  SearchPublicEventEditions,
  CreateEventEdition,
  UpdateEventEdition,
  ChangeEditionStatus,
  ListEventCalls,
  CreateEventCall,
  UpdateEventCall,
  ChangeCallStatus,
  SearchEventCalls,
  ListEventChallenges,
  CreateEventChallenge,
  GetEventCover,
  UpdateEventChallenge,
  ChangeChallengeStatus,
  SearchEventChallenges,
} from '@application/use-cases/events/EventUseCases';
import {
  ListChatSessions,
  CreateChatSession,
  ListChatMessages,
  StreamChatAnswer,
  ListKnowledgeChunks,
  ReindexKnowledge,
} from '@application/use-cases/intelligence/IntelligenceUseCases';
import {
  SearchApplications,
  GetApplication,
  ReviewApplication,
  ConvertApplicationToProject,
  GetConvertedApplicationProject,
  ListMyApplications,
  CreateApplication,
  WithdrawApplication,
  SubmitApplication,
  UploadApplicationDocument,
  SubmitPitchOpenCallApplication,
  SubmitInnovationChallengeApplication,
  UpdateApplication,
  SearchApplicationMemberCandidates,
  GetMyEditionApplication,
  GetMyApplicationHistory,
  GetMyApplicationById,
  GetApplicationRequirements,
  ListOpenApplicationChallenges,
} from '@application/use-cases/applications/ApplicationUseCases';
import {
  DownloadUserImportTemplate,
  ValidateUserImport,
  GetUserImportBatch,
  ListUserImportRows,
  ConfirmUserImport,
} from '@application/use-cases/users/UserImportUseCases';

import { HttpNotificationRepository } from '@infrastructure/repositories/HttpNotificationRepository';
import { HttpReportRepository } from '@infrastructure/repositories/HttpReportRepository';
import {
  ListNotifications, ListNotificationHistory, MarkNotificationRead, MarkAllNotificationsRead,
  ArchiveNotification, ListNotificationPreferences, SetNotificationPreference, SubscribeToNotifications,
} from '@application/use-cases/notifications/NotificationUseCases';
import {
  GetReportDashboard, GetReport, GetReportChart, GetMentorLoad, ExportReport,
  ListReportSchedules, CreateReportSchedule, DeactivateReportSchedule,
} from '@application/use-cases/reports/ReportUseCases';
import { GetTeamTimeline, GetTeamMemberHistory, GetTeamGroupingSuggestions, AcceptTeamInvitation, RejectTeamInvitation } from '@application/use-cases/teams/TeamUseCases';
import { UpdateInnovationLine } from '@application/use-cases/innovation-lines/InnovationLineUseCases';
import { GetProjectMentoring, AddMentorFeedback, EditMentorFeedback, DeleteMentorFeedback, AddStageFeedback } from '@application/use-cases/projects/ProjectUseCases';
import { HttpMentorRepository } from '@infrastructure/repositories/HttpMentorRepository';
import { HttpDeliverableRepository } from '@infrastructure/repositories/HttpDeliverableRepository';
import { HttpProjectMessageRepository } from '@infrastructure/repositories/HttpProjectMessageRepository';
import { ListProjectMessages, SendProjectMessage, DownloadMessageAttachment } from '@application/use-cases/messages/MessageUseCases';
import { ListProjectDeliverables, DownloadDeliverableDocument, ReviewDeliverableDocument, GetProjectRubric, EvaluateDeliverable, SubmitDeliverable, ListMyEvaluations } from '@application/use-cases/deliverables/DeliverableUseCases';
import {
  ListMentorAssignments, ListMentorAssignmentsPage, GetMentorAssignmentProject, ListMentorAlerts, RespondMentorAssignment, ListMentorProjects, ListMentorProjectsPage, GetMentorDashboard, GetMentorDashboardCover, ScheduleMentorSession,
  GetMentorSession, ListProjectSessions, ListMentorSessions, ListMentorSessionsPage, DownloadMentorMinutes, UpdateMentorSession, UploadMentorSessionMinutes,
} from '@application/use-cases/mentors/MentorUseCases';
import { GetPublicUserProfile } from '@application/use-cases/users/UserUseCases';
import { ResubmitApplication, CreateApplicationTeam, ListMyReferrals, GetMyReferral, SubmitTeacherReferral, DownloadReferralDocument, ReviewReferralDocument } from '@application/use-cases/applications/ApplicationUseCases';

// ── Repositorios concretos (infraestructura) ──
const authRepository = new HttpAuthRepository();
const profileRepository = new HttpProfileRepository();
const innovationLineRepository = new HttpInnovationLineRepository();
const userRepository = new HttpUserRepository();
const accessRepository = new HttpAccessRepository();
const teamRepository = new HttpTeamRepository();
const projectRepository = new HttpProjectRepository();
const eventRepository = new HttpEventRepository();
const intelligenceRepository = new HttpIntelligenceRepository();
const applicationRepository = new HttpApplicationRepository();
const userImportRepository = new HttpUserImportRepository();
const notificationRepository = new HttpNotificationRepository();
const mentorRepository = new HttpMentorRepository();
const certificateRepository = new HttpCertificateRepository();
const deliverableRepository = new HttpDeliverableRepository();
const projectMessageRepository = new HttpProjectMessageRepository();
const reportRepository = new HttpReportRepository();

// ── Casos de uso (aplicación), agrupados por dominio ──
const applicantAccessRepository = new HttpApplicantAccessRepository();

const progressBoardsRepository = new HttpProgressBoardsRepository();

export const container = {
  applicantAccess: {
    getMine: new GetMyApplicantAccess(applicantAccessRepository),
    request: new RequestApplicantAccess(applicantAccessRepository),
    listPending: new ListPendingApplicantAccess(applicantAccessRepository),
    approve: new ApproveApplicantAccess(applicantAccessRepository),
    reject: new RejectApplicantAccess(applicantAccessRepository),
  },
  auth: {
    authenticate: new AuthenticateUser(authRepository),
    refresh: new RefreshSession(authRepository),
    exchangeOAuthCode: new ExchangeOAuthCode(authRepository),
    logout: new LogoutUser(authRepository),
    getCurrentUser: new GetCurrentUser(authRepository),
    getGoogleOAuthUrl: new GetGoogleOAuthUrl(authRepository),
    passwordForgot: new RequestPasswordReset(authRepository),
    passwordReset: new ResetPassword(authRepository),
    mfaStatus: new GetMfaStatus(authRepository),
    mfaSetup: new SetupMfa(authRepository),
    mfaVerifySetup: new VerifyMfaSetup(authRepository),
    mfaRegenerateCodes: new RegenerateRecoveryCodes(authRepository),
    mfaDisable: new DisableMfa(authRepository),
    mfaChallengeVerify: new VerifyMfaChallenge(authRepository),
  },
  profile: {
    getProfile: new GetProfile(profileRepository),
    updateProfile: new UpdateProfile(profileRepository),
  },
  innovationLines: {
    list: new ListInnovationLines(innovationLineRepository),
    create: new CreateInnovationLine(innovationLineRepository),
    update: new UpdateInnovationLine(innovationLineRepository),
  },
  users: {
    publicProfile: new GetPublicUserProfile(userRepository),
    search: new SearchUsers(userRepository),
    getDetail: new GetUserDetail(userRepository),
    create: new CreateUser(userRepository),
    update: new UpdateUser(userRepository),
    changeStatus: new ChangeUserStatus(userRepository),
    assignRole: new AssignUserRole(userRepository),
    removeRole: new RemoveUserRole(userRepository),
    listRoles: new ListUserRoles(userRepository),
    syncRoles: new SyncUserRoles(userRepository),
    imports: {
      downloadTemplate: new DownloadUserImportTemplate(userImportRepository),
      validate: new ValidateUserImport(userImportRepository),
      getBatch: new GetUserImportBatch(userImportRepository),
      listRows: new ListUserImportRows(userImportRepository),
      confirm: new ConfirmUserImport(userImportRepository),
    },
  },
  access: {
    listRoles: new ListAccessRoles(accessRepository),
    getRole: new GetAccessRole(accessRepository),
    listPermissions: new ListAccessPermissions(accessRepository),
    updateRolePermissions: new UpdateRolePermissions(accessRepository),
    createRole: new CreateRole(accessRepository),
    updateRole: new UpdateRole(accessRepository),
  },
  teams: {
    timeline: new GetTeamTimeline(teamRepository),
    memberHistory: new GetTeamMemberHistory(teamRepository),
    groupingSuggestions: new GetTeamGroupingSuggestions(teamRepository),
    acceptInvitation: new AcceptTeamInvitation(teamRepository),
    rejectInvitation: new RejectTeamInvitation(teamRepository),
    search: new SearchTeams(teamRepository),
    getById: new GetTeam(teamRepository),
    create: new CreateTeam(teamRepository),
    update: new UpdateTeam(teamRepository),
    remove: new DeleteTeam(teamRepository),
    listProjects: new ListTeamProjects(teamRepository),
    linkProject: new LinkTeamProject(teamRepository),
    unlinkProject: new UnlinkTeamProject(teamRepository),
    listInvitations: new ListTeamInvitations(teamRepository),
    searchInvitationCandidates: new SearchInvitationCandidates(teamRepository),
    listMembers: new ListTeamMembers(teamRepository),
    updateMemberRole: new UpdateTeamMemberRole(teamRepository),
    removeMember: new RemoveTeamMember(teamRepository),
    inviteBulk: new InviteTeamMembersBulk(teamRepository),
    cancelInvitation: new CancelTeamInvitation(teamRepository),
    getActivity: new GetTeamActivity(teamRepository),
  },
  progressBoards: {
    load: new LoadProgressBoards(progressBoardsRepository),
    save: new SaveProgressBoards(progressBoardsRepository),
    activity: new ReadProgressActivity(progressBoardsRepository),
    download: new DownloadProgressAttachment(progressBoardsRepository),
  },
  projects: {
    mentoring: new GetProjectMentoring(projectRepository),
    addMentorFeedback: new AddMentorFeedback(projectRepository),
    editMentorFeedback: new EditMentorFeedback(projectRepository),
    deleteMentorFeedback: new DeleteMentorFeedback(projectRepository),
    addStageFeedback: new AddStageFeedback(projectRepository),
    search: new SearchProjects(projectRepository),
    getById: new GetProject(projectRepository),
    getCover: new GetProjectCover(projectRepository),
    changeStatus: new ChangeProjectStatus(projectRepository),
    create: new CreateProject(projectRepository),
    update: new UpdateProject(projectRepository),
    remove: new DeleteProject(projectRepository),
    listStages: new ListProjectStages(projectRepository),
    addStage: new AddProjectStage(projectRepository),
    completeStage: new CompleteProjectStage(projectRepository),
    listDocuments: new ListProjectDocuments(projectRepository),
    downloadDocument: new DownloadProjectDocument(projectRepository),
    uploadDocument: new UploadProjectDocument(projectRepository),
    deleteDocument: new DeleteProjectDocument(projectRepository),
    evaluate: new EvaluateProject(projectRepository),
    listEvaluations: new ListProjectEvaluations(projectRepository),
    addComment: new AddProjectComment(projectRepository),
    getTeamCandidates: new GetProjectTeamCandidates(projectRepository),
    listTimeline: new ListProjectTimeline(projectRepository),
    listKpis: new ListProjectKpis(projectRepository),
    recordKpi: new RecordProjectKpi(projectRepository),
    searchMentorCandidates: new SearchMentorCandidates(projectRepository),
    assignMentor: new AssignProjectMentor(projectRepository),
    addMember: new AddProjectMember(projectRepository),
    removeMember: new RemoveProjectMember(projectRepository),
  },
  events: {
    getCover: new GetEventCover(eventRepository),
    list: new ListEvents(eventRepository),
    create: new CreateEvent(eventRepository),
    update: new UpdateEvent(eventRepository),
    searchEditions: new SearchEventEditions(eventRepository),
    searchPublicEditions: new SearchPublicEventEditions(eventRepository),
    createEdition: new CreateEventEdition(eventRepository),
    updateEdition: new UpdateEventEdition(eventRepository),
    changeEditionStatus: new ChangeEditionStatus(eventRepository),
    listCalls: new ListEventCalls(eventRepository),
    createCall: new CreateEventCall(eventRepository),
    updateCall: new UpdateEventCall(eventRepository),
    changeCallStatus: new ChangeCallStatus(eventRepository),
    searchCalls: new SearchEventCalls(eventRepository),
    listChallenges: new ListEventChallenges(eventRepository),
    updateChallenge: new UpdateEventChallenge(eventRepository),
    createChallenge: new CreateEventChallenge(eventRepository),
    changeChallengeStatus: new ChangeChallengeStatus(eventRepository),
    searchChallenges: new SearchEventChallenges(eventRepository),
  },
  intelligence: {
    listSessions: new ListChatSessions(intelligenceRepository),
    createSession: new CreateChatSession(intelligenceRepository),
    listMessages: new ListChatMessages(intelligenceRepository),
    streamAnswer: new StreamChatAnswer(intelligenceRepository),
    listKnowledgeChunks: new ListKnowledgeChunks(intelligenceRepository),
    reindexKnowledge: new ReindexKnowledge(intelligenceRepository),
  },
  applications: {
    search: new SearchApplications(applicationRepository),
    getById: new GetApplication(applicationRepository),
    review: new ReviewApplication(applicationRepository),
    convertToProject: new ConvertApplicationToProject(applicationRepository),
    getConvertedProject: new GetConvertedApplicationProject(applicationRepository),
    listMine: new ListMyApplications(applicationRepository),
    create: new CreateApplication(applicationRepository),
    withdraw: new WithdrawApplication(applicationRepository),
    submit: new SubmitApplication(applicationRepository),
    uploadDocument: new UploadApplicationDocument(applicationRepository),
    submitPitchOpenCall: new SubmitPitchOpenCallApplication(applicationRepository),
    submitInnovationChallenge: new SubmitInnovationChallengeApplication(applicationRepository),
    update: new UpdateApplication(applicationRepository),
    searchMemberCandidates: new SearchApplicationMemberCandidates(applicationRepository),
    getMyEdition: new GetMyEditionApplication(applicationRepository),
    getMyHistory: new GetMyApplicationHistory(applicationRepository),
    getMyById: new GetMyApplicationById(applicationRepository),
    listOpenChallenges: new ListOpenApplicationChallenges(applicationRepository),
    getRequirements: new GetApplicationRequirements(applicationRepository),
    resubmit: new ResubmitApplication(applicationRepository),
    createTeam: new CreateApplicationTeam(applicationRepository),
    listReferrals: new ListMyReferrals(applicationRepository),
    getReferral: new GetMyReferral(applicationRepository),
    downloadReferralDocument: new DownloadReferralDocument(applicationRepository),
    reviewReferralDocument: new ReviewReferralDocument(applicationRepository),
    submitTeacherReferral: new SubmitTeacherReferral(applicationRepository),
  },
  mentors: {
    listAssignments: new ListMentorAssignments(mentorRepository),
    getAssignmentProject: new GetMentorAssignmentProject(mentorRepository),
    listAssignmentsPage: new ListMentorAssignmentsPage(mentorRepository),
    respondAssignment: new RespondMentorAssignment(mentorRepository),
    listAlerts: new ListMentorAlerts(mentorRepository),
    listProjects: new ListMentorProjects(mentorRepository),
    listProjectsPage: new ListMentorProjectsPage(mentorRepository),
    dashboard: new GetMentorDashboard(mentorRepository),
    dashboardCover: new GetMentorDashboardCover(mentorRepository),
    scheduleSession: new ScheduleMentorSession(mentorRepository),
    getSession: new GetMentorSession(mentorRepository),
    listProjectSessions: new ListProjectSessions(mentorRepository),
    listMySessionsPage: new ListMentorSessionsPage(mentorRepository),
    downloadMinutes: new DownloadMentorMinutes(mentorRepository),
    listMySessions: new ListMentorSessions(mentorRepository),
    updateSession: new UpdateMentorSession(mentorRepository),
    uploadMinutes: new UploadMentorSessionMinutes(mentorRepository),
  },
  messages: {
    list: new ListProjectMessages(projectMessageRepository),
    send: new SendProjectMessage(projectMessageRepository),
    downloadAttachment: new DownloadMessageAttachment(projectMessageRepository),
  },
  certificates: {
    list: new ListCertificates(certificateRepository),
    download: new DownloadCertificate(certificateRepository),
    downloadAll: new DownloadCertificates(certificateRepository),
  },
  deliverables: {
    list: new ListProjectDeliverables(deliverableRepository),
    downloadDocument: new DownloadDeliverableDocument(deliverableRepository),
    reviewDocument: new ReviewDeliverableDocument(deliverableRepository),
    getRubric: new GetProjectRubric(deliverableRepository),
    evaluate: new EvaluateDeliverable(deliverableRepository),
    submit: new SubmitDeliverable(deliverableRepository),
    myEvaluations: new ListMyEvaluations(deliverableRepository),
  },
  notifications: {
    list: new ListNotifications(notificationRepository),
    history: new ListNotificationHistory(notificationRepository),
    markRead: new MarkNotificationRead(notificationRepository),
    markAllRead: new MarkAllNotificationsRead(notificationRepository),
    archive: new ArchiveNotification(notificationRepository),
    preferences: new ListNotificationPreferences(notificationRepository),
    setPreference: new SetNotificationPreference(notificationRepository),
    subscribe: new SubscribeToNotifications(notificationRepository),
  },
  reports: {
    dashboard: new GetReportDashboard(reportRepository),
    get: new GetReport(reportRepository),
    chart: new GetReportChart(reportRepository),
    mentorLoad: new GetMentorLoad(reportRepository),
    export: new ExportReport(reportRepository),
    listSchedules: new ListReportSchedules(reportRepository),
    createSchedule: new CreateReportSchedule(reportRepository),
    deactivateSchedule: new DeactivateReportSchedule(reportRepository),
  },
} as const;

export type AppContainer = typeof container;
