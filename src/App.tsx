/* src/App.tsx */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './presentation/pages/auth/LoginPage.tsx';
import { OAuthCallbackPage } from './presentation/pages/auth/OAuthCallbackPage.tsx';
import { AuthGuard } from './presentation/components/auth/AuthGuard.tsx';
import { RoleDashboard } from './presentation/components/auth/RoleDashboard.tsx';
import { RoleGuard } from './presentation/components/auth/RoleGuard.tsx';
import { AppShell } from './presentation/components/layout/AppShell.tsx';
import { AdminUsersPage } from './presentation/pages/admin/AdminUsersPage.tsx';
import { AdminAccessPage } from './presentation/pages/admin/AdminAccessPage.tsx';
import { AdminProjectsPage } from './presentation/pages/admin/AdminProjectsPage.tsx';
import { AdminProjectAssignmentsPage } from './presentation/pages/admin/AdminProjectAssignmentsPage.tsx';
import { AdminProjectDocumentsPage } from './presentation/pages/admin/AdminProjectDocumentsPage.tsx';
import { AdminRoadmapPage } from './presentation/pages/admin/AdminRoadmapPage.tsx';
import { AdminInnovationLinesPage } from './presentation/pages/admin/AdminInnovationLinesPage.tsx';
import { AdminEventsPage } from './presentation/pages/admin/AdminEventsPage.tsx';
import { AdminEventEditionsPage } from './presentation/pages/admin/AdminEventEditionsPage.tsx';
import { AdminApplicationsPage } from './presentation/pages/admin/AdminApplicationsPage.tsx';
import { AdminEditionScopePage } from './presentation/pages/admin/AdminEditionScopePage.tsx';
import { AdminTeamsPage } from './presentation/pages/admin/AdminTeamsPage.tsx';
import { AdminParticipantsPage } from './presentation/pages/admin/AdminParticipantsPage.tsx';
import { ProjectsPage } from './presentation/pages/participant/ProjectsPage.tsx';
import { ProjectDetailPage } from './presentation/pages/participant/ProjectDetailPage.tsx';
import { DeliverableDetailPage } from './presentation/pages/participant/DeliverableDetailPage.tsx';
import { ConvocatoriaDetailPage } from './presentation/pages/participant/ConvocatoriaDetailPage.tsx';
import { ConvocatoriasPage } from './presentation/pages/participant/ConvocatoriasPage.tsx';
import { MyApplicationsPage } from './presentation/pages/participant/MyApplicationsPage.tsx';
import { TeamMembersPage } from './presentation/pages/participant/TeamMembersPage.tsx';
import { TeamChatPage } from './presentation/pages/participant/TeamChatPage.tsx';
import { TeamFilesPage } from './presentation/pages/participant/TeamFilesPage.tsx';
import { BitacoraPage } from './presentation/pages/participant/BitacoraPage.tsx';
import { DiariosPage } from './presentation/pages/participant/DiariosPage.tsx';
import { AsesorChatPage } from './presentation/pages/participant/AsesorChatPage.tsx';
import { AsesorSessionsPage } from './presentation/pages/participant/AsesorSessionsPage.tsx';
import { PropuestasPage } from './presentation/pages/participant/PropuestasPage.tsx';
import { CronogramaPage } from './presentation/pages/participant/CronogramaPage.tsx';
import { TrayectoriaPage } from './presentation/pages/participant/TrayectoriaPage.tsx';
import { UserProfilePage } from './presentation/pages/profile/UserProfilePage.tsx';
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

          {/* All authenticated pages share AppShell as layout */}
          <Route element={<AuthGuard />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<RoleDashboard />} />
              <Route path="/admin/users" element={<RoleGuard allowedProfiles={['admin']}><AdminUsersPage /></RoleGuard>} />
              <Route path="/admin/access" element={<RoleGuard allowedProfiles={['admin']}><AdminAccessPage /></RoleGuard>} />
              <Route path="/admin/access/:roleCode" element={<RoleGuard allowedProfiles={['admin']}><AdminAccessPage /></RoleGuard>} />
              <Route path="/admin/projects" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectsPage /></RoleGuard>} />
              <Route path="/admin/projects/roadmap" element={<RoleGuard allowedProfiles={['admin']}><AdminRoadmapPage /></RoleGuard>} />
              <Route path="/admin/projects/documents" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectDocumentsPage /></RoleGuard>} />
              <Route path="/admin/projects/assignments" element={<RoleGuard allowedProfiles={['admin']}><AdminProjectAssignmentsPage /></RoleGuard>} />
              <Route path="/admin/teams" element={<RoleGuard allowedProfiles={['admin']}><AdminTeamsPage /></RoleGuard>} />
              <Route path="/admin/teams/participants" element={<RoleGuard allowedProfiles={['admin']}><AdminParticipantsPage /></RoleGuard>} />
              <Route path="/admin/innovation-lines" element={<RoleGuard allowedProfiles={['admin']}><AdminInnovationLinesPage /></RoleGuard>} />
              <Route path="/admin/events" element={<RoleGuard allowedProfiles={['admin']}><AdminEventsPage /></RoleGuard>} />
              <Route path="/admin/events/editions" element={<RoleGuard allowedProfiles={['admin']}><AdminEventEditionsPage /></RoleGuard>} />
              <Route path="/admin/postulaciones" element={<RoleGuard allowedProfiles={['admin']}><AdminApplicationsPage /></RoleGuard>} />
              <Route path="/admin/events/convocatorias-retos" element={<RoleGuard allowedProfiles={['admin']}><AdminEditionScopePage /></RoleGuard>} />
              <Route path="/plan/cronograma" element={<CronogramaPage />} />
              <Route path="/plan/propuestas" element={<PropuestasPage />} />
              <Route path="/trayectoria" element={<TrayectoriaPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/projects/:projectId/deliverables/:deliverableId" element={<DeliverableDetailPage />} />
              <Route path="/convocatorias" element={<ConvocatoriasPage />} />
              <Route path="/convocatorias/:id" element={<ConvocatoriaDetailPage />} />
              <Route path="/postulaciones" element={<MyApplicationsPage />} />
              <Route path="/team/members" element={<TeamMembersPage />} />
              <Route path="/team/chat" element={<TeamChatPage />} />
              <Route path="/team/files" element={<TeamFilesPage />} />
              <Route path="/seguimiento/bitacora" element={<BitacoraPage />} />
              <Route path="/seguimiento/diarios" element={<DiariosPage />} />
              <Route path="/asesor/chat" element={<AsesorChatPage />} />
              <Route path="/asesor/sesiones" element={<AsesorSessionsPage />} />
              <Route path="/profile" element={<UserProfilePage />} />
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
