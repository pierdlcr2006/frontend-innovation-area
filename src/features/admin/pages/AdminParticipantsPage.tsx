import { AdminTeamInvitationsBoard } from '../../../components/admin/AdminTeamInvitationsBoard';
import { PageWrapper } from '../../../components/layout/PageWrapper';

export function AdminParticipantsPage() {
  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Participantes', active: true },
      ]}
    >
      <AdminTeamInvitationsBoard />
    </PageWrapper>
  );
}
