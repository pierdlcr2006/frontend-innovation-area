import { AdminTeamInvitationsBoard } from '../../../components/admin/AdminTeamInvitationsBoard';
import { PageWrapper } from '../../../components/layout/PageWrapper';

export function AdminParticipantsPage() {
  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control' },
        { label: 'Teams & Collaboration' },
        { label: 'Participantes', active: true },
      ]}
    >
      <AdminTeamInvitationsBoard />
    </PageWrapper>
  );
}
