import { ParticipantDashboard } from '../../pages/participant/ParticipantDashboard';
import { AdminDashboardPage } from '../../pages/admin/AdminDashboardPage';
import { getUserProfile } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

export function RoleDashboard() {
  const roles = useAuthStore((state) => state.session?.user.roles ?? []);
  const profile = getUserProfile(roles);

  if (profile === 'admin') {
    return <AdminDashboardPage />;
  }

  return <ParticipantDashboard />;
}
