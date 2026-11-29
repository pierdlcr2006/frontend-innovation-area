import { ApplicantHomePage } from '@presentation/pages/participant/ApplicantHomePage';
import { ParticipantDashboard } from '../../pages/participant/ParticipantDashboard';
import { AdminDashboardPage } from '../../pages/admin/AdminDashboardPage';
import { TeacherDashboardPage } from '../../pages/teacher/TeacherDashboardPage';
import { getParticipantScope, getUserProfile } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

export function RoleDashboard() {
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);

  if (profile === 'admin') {
    return <AdminDashboardPage />;
  }

  if (profile === 'teacher') {
    return <TeacherDashboardPage />;
  }

  const scope = getParticipantScope(roles);
  if (scope !== 'student') {
    return <ApplicantHomePage scope={scope} />;
  }

  return <ParticipantDashboard />;
}
