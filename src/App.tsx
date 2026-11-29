import { AdminApplicantAccessPage } from '@presentation/pages/admin/AdminApplicantAccessPage';
/* src/App.tsx */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './presentation/pages/auth/LoginPage.tsx';
import { OAuthCallbackPage } from './presentation/pages/auth/OAuthCallbackPage.tsx';
import { ResetPasswordPage } from './presentation/pages/auth/ResetPasswordPage.tsx';
import { PASSWORD_RESET_PATH } from '@shared/constants';
import { AuthGuard } from './presentation/components/auth/AuthGuard.tsx';
import { RoleDashboard } from './presentation/components/auth/RoleDashboard.tsx';
import { RoleGuard } from './presentation/components/auth/RoleGuard.tsx';
import { AppShell } from './presentation/components/layout/AppShell.tsx';
import { TeacherDeliverablesPage } from './presentation/pages/teacher/TeacherDeliverablesPage.tsx';
import { TeacherDeliverableEvaluationPage } from './presentation/pages/teacher/TeacherDeliverableEvaluationPage.tsx';
import { TeacherReportPage } from './presentation/pages/teacher/TeacherReportPage.tsx';
import { TeacherChatPage } from './presentation/pages/teacher/TeacherChatPage.tsx';
import { TeacherProjectsPage } from './presentation/pages/teacher/TeacherProjectsPage.tsx';
import { TeacherProjectFollowUpPage } from '@presentation/pages/teacher/TeacherProjectFollowUpPage';
import { TeacherAssignmentsPage } from './presentation/pages/teacher/TeacherAssignmentsPage.tsx';
import { TeacherSessionsPage } from './presentation/pages/teacher/TeacherSessionsPage.tsx';
import { TeacherReferralsPage } from './presentation/pages/teacher/TeacherReferralsPage.tsx';
import { AdminUsersPage } from './presentation/pages/admin/AdminUsersPage.tsx';
import { AdminUserFormPage } from './presentation/pages/admin/AdminUserFormPage.tsx';
import { AdminUserImportPage } from './presentation/pages/admin/AdminUserImportPage.tsx';
import { AdminAccessPage } from './presentation/pages/admin/AdminAccessPage.tsx';
import { AdminRolesPage } from './presentation/pages/admin/AdminRolesPage.tsx';
import { AdminRoleFormPage } from './presentation/pages/admin/AdminRoleFormPage.tsx';
import { AdminProjectsPage } from './presentation/pages/admin/AdminProjectsPage.tsx';
import { AdminProjectAssignmentsPage } from './presentation/pages/admin/AdminProjectAssignmentsPage.tsx';
import { AdminProjectDocumentsPage } from './presentation/pages/admin/AdminProjectDocumentsPage.tsx';
import { AdminRoadmapPage } from './presentation/pages/admin/AdminRoadmapPage.tsx';
import { AdminInnovationLinesPage } from './presentation/pages/admin/AdminInnovationLinesPage.tsx';
import { AdminEventsPage } from './presentation/pages/admin/AdminEventsPage.tsx';
import { AdminEventFormPage } from './presentation/pages/admin/AdminEventFormPage.tsx';
import { AdminEventEditionsPage } from './presentation/pages/admin/AdminEventEditionsPage.tsx';
import { AdminEventEditionFormPage } from './presentation/pages/admin/AdminEventEditionFormPage.tsx';
import { AdminEventEditionManagePage } from './presentation/pages/admin/AdminEventEditionManagePage.tsx';
import { AdminEventEditionCallsPage } from './presentation/pages/admin/AdminEventEditionCallsPage.tsx';
import { AdminEventEditionChallengesPage } from './presentation/pages/admin/AdminEventEditionChallengesPage.tsx';
import { AdminEventEditionDetailPage } from './presentation/pages/admin/AdminEventEditionDetailPage.tsx';
import { AdminApplicationsPage } from './presentation/pages/admin/AdminApplicationsPage.tsx';
import { AdminReportsPage } from './presentation/pages/admin/AdminReportsPage.tsx';
import { AdminCallsPage } from './presentation/pages/admin/AdminCallsPage.tsx';
import { AdminCallFormPage } from './presentation/pages/admin/AdminCallFormPage.tsx';
import { AdminChallengesPage } from './presentation/pages/admin/AdminChallengesPage.tsx';
import { AdminChallengeFormPage } from './presentation/pages/admin/AdminChallengeFormPage.tsx';
import { AdminTeamsPage } from './presentation/pages/admin/AdminTeamsPage.tsx';
import { AdminParticipantsPage } from './presentation/pages/admin/AdminParticipantsPage.tsx';
import { ProjectsPage } from './presentation/pages/participant/ProjectsPage.tsx';
import { ProjectDetailPage } from './presentation/pages/participant/ProjectDetailPage.tsx';
import { DeliverableDetailPage } from './presentation/pages/participant/DeliverableDetailPage.tsx';
import { ConvocatoriaDetailPage } from './presentation/pages/participant/ConvocatoriaDetailPage.tsx';
import { ConvocatoriasPage } from './presentation/pages/participant/ConvocatoriasPage.tsx';
import { MyApplicationsPage } from './presentation/pages/participant/MyApplicationsPage.tsx';
import { TeamMembersPage } from './presentation/pages/participant/TeamMembersPage.tsx';
import { MyTeamsPage } from './presentation/pages/participant/MyTeamsPage.tsx';
import { TeamChatPage } from './presentation/pages/participant/TeamChatPage.tsx';
import { TeamFilesPage } from './presentation/pages/participant/TeamFilesPage.tsx';
import { BitacoraPage } from './presentation/pages/participant/BitacoraPage.tsx';
import { DiariosPage } from './presentation/pages/participant/DiariosPage.tsx';
import { AsesorChatPage } from './presentation/pages/participant/AsesorChatPage.tsx';
import { AsesorSessionsPage } from './presentation/pages/participant/AsesorSessionsPage.tsx';
import { PropuestasPage } from './presentation/pages/participant/PropuestasPage.tsx';
import { CronogramaPage } from './presentation/pages/participant/CronogramaPage.tsx';
import { TrayectoriaPage } from './presentation/pages/participant/TrayectoriaPage.tsx';
import { SettingsPage } from '@presentation/pages/profile/SettingsPage';
import { UserProfilePage } from './presentation/pages/profile/UserProfilePage.tsx';
import { NotificationProjectPage } from '@presentation/pages/notifications/NotificationProjectPage';
import { NotificationSessionPage } from '@presentation/pages/notifications/NotificationSessionPage';
import { NotificationsPage } from './presentation/pages/notifications/NotificationsPage.tsx';
import { NotFoundPage } from './presentation/pages/NotFoundPage.tsx';

/**
 * App — Root routing.
 *
 * AppShell is used as a **layout route** so it mounts ONCE.
 * The Sidebar/Topbar persist across navigations — their state
 * (isPinned, hover, open dropdowns) is never lost.
 */
function App() {
  return (
    <Router>
      <div className="antialiased text-[var(--text-primary)]">
        <Routes>
          {/* Auth — no shell */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/oauth2/callback" element={<OAuthCallbackPage />} />
          <Route path={PASSWORD_RESET_PATH} element={<ResetPasswordPage />} />

          {/* All authenticated pages share AppShell as layout */}
          <Route element={<AuthGuard />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<RoleDashboard />} />
              <Route path="/admin/users" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminUsersPage /></RoleGuard>} />
              <Route path="/admin/users/applicant-access" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminApplicantAccessPage /></RoleGuard>} />
              <Route path="/admin/users/new" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminUserFormPage /></RoleGuard>} />
              <Route path="/admin/users/:userId/edit" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminUserFormPage /></RoleGuard>} />
              <Route path="/admin/users/import" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminUserImportPage /></RoleGuard>} />
              <Route path="/admin/users/import/:batchId" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminUserImportPage /></RoleGuard>} />
              <Route path="/admin/access" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminAccessPage /></RoleGuard>} />
              <Route path="/admin/access/:roleCode" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminAccessPage /></RoleGuard>} />
              <Route path="/admin/roles" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminRolesPage /></RoleGuard>} />
              <Route path="/admin/roles/new" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminRoleFormPage /></RoleGuard>} />
              <Route path="/admin/roles/:roleCode/edit" element={<RoleGuard platformAdminOnly allowedProfiles={['admin']}><AdminRoleFormPage /></RoleGuard>} />
              <Route path="/admin/projects" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectsPage /></RoleGuard>} />
              <Route path="/admin/projects/roadmap" element={<RoleGuard allowedProfiles={['admin']}><AdminRoadmapPage /></RoleGuard>} />
              <Route path="/admin/projects/documents" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectDocumentsPage /></RoleGuard>} />
              <Route path="/admin/projects/assignments" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectAssignmentsPage /></RoleGuard>} />
              <Route path="/admin/teams" element={<RoleGuard allowedProfiles={['admin']}><AdminTeamsPage /></RoleGuard>} />
              <Route path="/admin/teams/participants" element={<RoleGuard allowedProfiles={['admin']}><AdminParticipantsPage /></RoleGuard>} />
              <Route path="/admin/innovation-lines" element={<RoleGuard allowedProfiles={['admin']}><AdminInnovationLinesPage /></RoleGuard>} />
              <Route path="/admin/events" element={<RoleGuard allowedProfiles={['admin']}><AdminEventsPage /></RoleGuard>} />
              <Route path="/admin/events/new" element={<RoleGuard allowedProfiles={['admin']}><AdminEventFormPage /></RoleGuard>} />
              <Route path="/admin/events/:eventId/edit" element={<RoleGuard allowedProfiles={['admin']}><AdminEventFormPage /></RoleGuard>} />
              <Route path="/admin/events/editions" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionsPage /></RoleGuard>} />
              <Route path="/admin/events/editions/new" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionFormPage /></RoleGuard>} />
              <Route path="/admin/events/editions/:editionId/edit" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionManagePage /></RoleGuard>} />
              <Route path="/admin/events/editions/:editionId/detail" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionDetailPage /></RoleGuard>} />
               <Route path="/admin/events/editions/:editionId/calls" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionCallsPage /></RoleGuard>} />
              <Route path="/admin/events/editions/:editionId/challenges" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionChallengesPage /></RoleGuard>} />
              <Route path="/admin/calls" element={<RoleGuard allowedProfiles={['admin']}><AdminCallsPage /></RoleGuard>} />
              <Route path="/admin/calls/new" element={<RoleGuard allowedProfiles={['admin']}><AdminCallFormPage /></RoleGuard>} />
              <Route path="/admin/calls/:callId/edit" element={<RoleGuard allowedProfiles={['admin']}><AdminCallFormPage /></RoleGuard>} />
              <Route path="/admin/challenges" element={<RoleGuard allowedProfiles={['admin']}><AdminChallengesPage /></RoleGuard>} />
              <Route path="/admin/challenges/:editionId/:challengeId/edit" element={<RoleGuard allowedProfiles={['admin']}><AdminChallengeFormPage /></RoleGuard>} />
              <Route path="/admin/challenges/new" element={<RoleGuard allowedProfiles={['admin']}><AdminChallengeFormPage /></RoleGuard>} />
              <Route path="/admin/postulaciones" element={<RoleGuard allowedProfiles={['admin']}><AdminApplicationsPage /></RoleGuard>} />
              <Route path="/admin/reports" element={<RoleGuard allowedProfiles={['admin']}><AdminReportsPage /></RoleGuard>} />
              <Route path="/teacher/projects" element={<RoleGuard allowedProfiles={['teacher']}><TeacherProjectsPage /></RoleGuard>} />
              <Route path="/teacher/projects/:projectId/follow-up" element={<RoleGuard allowedProfiles={['teacher']}><TeacherProjectFollowUpPage /></RoleGuard>} />
              <Route path="/teacher/deliverables" element={<RoleGuard allowedProfiles={['teacher']}><TeacherDeliverablesPage /></RoleGuard>} />
              <Route path="/teacher/deliverables/:projectId/:deliverableId/evaluate" element={<RoleGuard allowedProfiles={['teacher']}><TeacherDeliverableEvaluationPage /></RoleGuard>} />
              <Route path="/teacher/report" element={<RoleGuard allowedProfiles={['teacher']}><TeacherReportPage /></RoleGuard>} />
              <Route path="/teacher/chat" element={<RoleGuard allowedProfiles={['teacher']}><TeacherChatPage /></RoleGuard>} />
              <Route path="/teacher/assignments" element={<RoleGuard allowedProfiles={['teacher']}><TeacherAssignmentsPage /></RoleGuard>} />
              <Route path="/teacher/sessions" element={<RoleGuard allowedProfiles={['teacher']}><TeacherSessionsPage /></RoleGuard>} />
              <Route path="/teacher/referrals" element={<RoleGuard allowedProfiles={['teacher']}><TeacherReferralsPage /></RoleGuard>} />
              <Route path="/plan/cronograma" element={<RoleGuard allowedProfiles={['participant']}><CronogramaPage /></RoleGuard>} />
              <Route path="/plan/propuestas" element={<RoleGuard allowedProfiles={['participant']}><PropuestasPage /></RoleGuard>} />
              <Route path="/trayectoria" element={<RoleGuard allowedProfiles={['participant']}><TrayectoriaPage /></RoleGuard>} />
              <Route path="/projects" element={<RoleGuard allowedProfiles={['participant']}><ProjectsPage /></RoleGuard>} />
              <Route path="/projects/:id" element={<RoleGuard allowedProfiles={['participant']}><ProjectDetailPage /></RoleGuard>} />
              <Route path="/projects/:projectId/deliverables/:deliverableId" element={<RoleGuard allowedProfiles={['participant']}><DeliverableDetailPage /></RoleGuard>} />
              <Route path="/convocatorias" element={<RoleGuard participantScopes={['student', 'applicant', 'guest']} allowedProfiles={['participant']}><ConvocatoriasPage /></RoleGuard>} />
              <Route path="/convocatorias/:id" element={<RoleGuard participantScopes={['student', 'applicant', 'guest']} allowedProfiles={['participant']}><ConvocatoriaDetailPage /></RoleGuard>} />
              <Route path="/postulaciones" element={<RoleGuard participantScopes={['student', 'applicant']} allowedProfiles={['participant']}><MyApplicationsPage /></RoleGuard>} />
              <Route path="/team/members" element={<RoleGuard allowedProfiles={['participant']}><TeamMembersPage /></RoleGuard>} />
              <Route path="/my-teams" element={<RoleGuard allowedProfiles={['participant', 'teacher']}><MyTeamsPage /></RoleGuard>} />
              <Route path="/team/chat" element={<RoleGuard allowedProfiles={['participant']}><TeamChatPage /></RoleGuard>} />
              <Route path="/team/files" element={<RoleGuard allowedProfiles={['participant']}><TeamFilesPage /></RoleGuard>} />
              <Route path="/seguimiento/bitacora" element={<RoleGuard allowedProfiles={['participant']}><BitacoraPage /></RoleGuard>} />
              <Route path="/seguimiento/diarios" element={<RoleGuard allowedProfiles={['participant']}><DiariosPage /></RoleGuard>} />
              <Route path="/asesor/chat" element={<RoleGuard allowedProfiles={['participant']}><AsesorChatPage /></RoleGuard>} />
              <Route path="/asesor/sesiones" element={<RoleGuard allowedProfiles={['participant']}><AsesorSessionsPage /></RoleGuard>} />
              <Route path="/profile" element={<UserProfilePage />} />
              <Route path="/settings" element={<RoleGuard allowedProfiles={['participant']} participantScopes={['student']}><SettingsPage /></RoleGuard>} />
              <Route path="/notifications/project/:projectId" element={<NotificationProjectPage />} />
              <Route path="/notifications/sessions/:sessionId" element={<NotificationSessionPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
