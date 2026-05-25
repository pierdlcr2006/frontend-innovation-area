import { ParticipantDashboard } from '../../features/participant/pages/ParticipantDashboard';
import { AdminDashboardPage } from '../../features/admin/pages/AdminDashboardPage';
import { getUserProfile } from '../../lib/roles';
import { useAuthStore } from '../../store/useAuthStore';

export function RoleDashboard() {
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);

  if (profile === 'admin') {
    return <AdminDashboardPage />;
  }

  return <ParticipantDashboard />;
}
