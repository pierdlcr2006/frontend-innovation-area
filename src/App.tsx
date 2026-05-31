/* src/App.tsx */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './features/auth/pages/LoginPage.tsx';
import { OAuthCallbackPage } from './features/auth/pages/OAuthCallbackPage.tsx';
import { AuthGuard } from './components/auth/AuthGuard.tsx';
import { RoleDashboard } from './components/auth/RoleDashboard.tsx';
import { RoleGuard } from './components/auth/RoleGuard.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { AdminUsersPage } from './features/admin/pages/AdminUsersPage.tsx';
import { AdminAccessPage } from './features/admin/pages/AdminAccessPage.tsx';
import { AdminProjectsPage } from './features/admin/pages/AdminProjectsPage.tsx';
import { AdminProjectAssignmentsPage } from './features/admin/pages/AdminProjectAssignmentsPage.tsx';
import { AdminProjectDocumentsPage } from './features/admin/pages/AdminProjectDocumentsPage.tsx';
import { AdminRoadmapPage } from './features/admin/pages/AdminRoadmapPage.tsx';
import { AdminInnovationLinesPage } from './features/admin/pages/AdminInnovationLinesPage.tsx';
import { AdminTeamsPage } from './features/admin/pages/AdminTeamsPage.tsx';
import { AdminParticipantsPage } from './features/admin/pages/AdminParticipantsPage.tsx';
import { ProjectsPage } from './features/participant/pages/ProjectsPage.tsx';
import { ProjectDetailPage } from './features/participant/pages/ProjectDetailPage.tsx';
import { DeliverableDetailPage } from './features/participant/pages/DeliverableDetailPage.tsx';
import { ConvocatoriaDetailPage } from './features/participant/pages/ConvocatoriaDetailPage.tsx';
import { TeamMembersPage } from './features/participant/pages/TeamMembersPage.tsx';
import { TeamChatPage } from './features/participant/pages/TeamChatPage.tsx';
import { TeamFilesPage } from './features/participant/pages/TeamFilesPage.tsx';
import { BitacoraPage } from './features/participant/pages/BitacoraPage.tsx';
import { DiariosPage } from './features/participant/pages/DiariosPage.tsx';
import { AsesorChatPage } from './features/participant/pages/AsesorChatPage.tsx';
import { AsesorSessionsPage } from './features/participant/pages/AsesorSessionsPage.tsx';
import { PropuestasPage } from './features/participant/pages/PropuestasPage.tsx';
import { CronogramaPage } from './features/participant/pages/CronogramaPage.tsx';
import { TrayectoriaPage } from './features/participant/pages/TrayectoriaPage.tsx';
import { UserProfilePage } from './features/profile/pages/UserProfilePage.tsx';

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
              <Route path="/plan/cronograma" element={<CronogramaPage />} />
              <Route path="/plan/propuestas" element={<PropuestasPage />} />
              <Route path="/trayectoria" element={<TrayectoriaPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/projects/:projectId/deliverables/:deliverableId" element={<DeliverableDetailPage />} />
              <Route path="/convocatorias/:id" element={<ConvocatoriaDetailPage />} />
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
        </Routes>
      </div>
    </Router>
  );
}

export default App;
