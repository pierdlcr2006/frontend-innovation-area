/* src/App.tsx */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './features/auth/pages/LoginPage.tsx';
import { ParticipantDashboard } from './features/participant/pages/ParticipantDashboard.tsx';
import { ProjectsPage } from './features/participant/pages/ProjectsPage.tsx';
import { ProjectDetailPage } from './features/participant/pages/ProjectDetailPage.tsx';
import { DeliverableDetailPage } from './features/participant/pages/DeliverableDetailPage.tsx';
import { ConvocatoriaDetailPage } from './features/participant/pages/ConvocatoriaDetailPage.tsx';
import { TeamMembersPage } from './features/participant/pages/TeamMembersPage.tsx';
import { TeamChatPage } from './features/participant/pages/TeamChatPage.tsx';
import { TeamFilesPage } from './features/participant/pages/TeamFilesPage.tsx';

function App() {
  return (
    <Router>
      <div className="antialiased text-[var(--text-primary)]">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ParticipantDashboard />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/projects/:projectId/deliverables/:deliverableId" element={<DeliverableDetailPage />} />
          <Route path="/convocatorias/:id" element={<ConvocatoriaDetailPage />} />
          <Route path="/team/members" element={<TeamMembersPage />} />
          <Route path="/team/chat" element={<TeamChatPage />} />
          <Route path="/team/files" element={<TeamFilesPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
