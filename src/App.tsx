/* src/App.tsx */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './features/auth/pages/LoginPage.tsx';
import { ParticipantDashboard } from './features/participant/pages/ParticipantDashboard.tsx';

function App() {
  return (
    <Router>
      <div className="antialiased text-[var(--text-primary)]">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ParticipantDashboard />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
