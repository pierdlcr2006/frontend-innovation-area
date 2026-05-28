import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { AdminTeamDetailModal } from '../../../components/admin/AdminTeamDetailModal';
import { AdminTeamForm } from '../../../components/admin/AdminTeamForm';
import { AdminTeamProjectAssignmentModal } from '../../../components/admin/AdminTeamProjectAssignmentModal';
import { AdminTeamsList } from '../../../components/admin/AdminTeamsList';
import { AdminTeamsToolbar } from '../../../components/admin/AdminTeamsToolbar';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/ui/Button';
import { ConfirmationModal } from '../../../components/ui/ConfirmationModal';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { FormModalShell } from '../../../components/ui/FormModalShell';
import { Modal } from '../../../components/ui/Modal';
import { useAdminTeams } from '../hooks/useAdminTeams';
import type { AdminProjectSummary, AdminTeamSearchParams, AdminTeamSummary, CreateTeamPayload } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

type ProjectAssignmentState = {
  team: AdminTeamSummary;
  currentProject: AdminProjectSummary | null;
} | null;

function getProjectFromTeam(team: AdminTeamSummary): AdminProjectSummary | null {
  if (team.project) return team.project;
  if (team.projects?.[0]) return team.projects[0];
  if (!team.projectId) return null;

  return {
    id: team.projectId,
    name: 'Proyecto asignado',
    innovationLineId: null,
    status: 'ACTIVE',
    startDate: null,
    endDate: null,
    createdAt: '',
    updatedAt: '',
  };
}

export function AdminTeamsPage() {
  const [filters, setFilters] = useState<AdminTeamSearchParams>({
    page: 0,
    size: 5,
    sort: 'updatedAt,desc',
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<AdminTeamSummary | null>(null);
  const [projectAssignment, setProjectAssignment] = useState<ProjectAssignmentState>(null);
  const [assignedProjectsByTeam, setAssignedProjectsByTeam] = useState<Record<string, AdminProjectSummary | null>>({});
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const teams = useAdminTeams(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const openCreateModal = () => {
    teams.clearSelectedTeam();
    setIsModalOpen(true);
  };

  const openEditModal = async (team: AdminTeamSummary) => {
    const detail = await teams.selectTeam(team.id);
    if (detail) setIsModalOpen(true);
  };

  const openDetailModal = async (team: AdminTeamSummary) => {
    const detail = await teams.selectTeam(team.id);
    if (detail) setIsDetailOpen(true);
  };

  const handleSubmit = async (payload: CreateTeamPayload) => {
    if (teams.selectedTeam?.id) {
      const updated = await teams.updateTeam(teams.selectedTeam.id, payload);
      setFeedback({ type: 'success', message: 'Team actualizado correctamente.' });
      return updated;
    }

    const created = await teams.createTeam(payload);
    setFeedback({ type: 'success', message: 'Team creado correctamente.' });
    return created;
  };

  const closeModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) teams.clearSelectedTeam();
  };

  const handleDelete = async () => {
    if (!teamToDelete) return;
    await teams.deleteTeam(teamToDelete.id);
    setFeedback({ type: 'success', message: 'Team eliminado correctamente.' });
    setTeamToDelete(null);
  };

  const getAssignedProject = (team: AdminTeamSummary) => {
    if (Object.prototype.hasOwnProperty.call(assignedProjectsByTeam, team.id)) {
      return assignedProjectsByTeam[team.id];
    }

    return getProjectFromTeam(team);
  };

  const openProjectAssignment = (team: AdminTeamSummary, currentProject: AdminProjectSummary | null) => {
    setProjectAssignment({ team, currentProject });
  };

  const handleProjectAssignment = async (nextProject: AdminProjectSummary | null) => {
    if (!projectAssignment) return;

    const { team, currentProject } = projectAssignment;
    const currentProjectId = currentProject?.id ?? null;
    const nextProjectId = nextProject?.id ?? null;

    if (currentProjectId && currentProjectId !== nextProjectId) {
      await teams.unlinkProject(team.id, currentProjectId);
    }

    if (nextProjectId && currentProjectId !== nextProjectId) {
      await teams.linkProject(team.id, nextProjectId);
    }

    setAssignedProjectsByTeam((current) => ({ ...current, [team.id]: nextProject }));
    setFeedback({
      type: 'success',
      message: nextProject ? 'Proyecto asignado correctamente.' : 'Proyecto desasignado correctamente.',
    });
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Teams & Collaboration', active: true },
      ]}
      className="pb-20"
    >
      {(feedback || teams.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? teams.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminTeamsToolbar
        filters={filters}
        onChange={setFilters}
        action={(
          <Button
            type="button"
            variant="navy"
            fullWidth
            disabled={teams.isMutating}
            onClick={openCreateModal}
            className="h-[54px] min-w-full border border-[var(--surface-base)] shadow-[var(--shadow-card)] ring-1 ring-[var(--border-default)] xl:min-w-[220px]"
          >
            <Plus size={17} aria-hidden="true" />
            Nuevo team
          </Button>
        )}
      />

      <AdminTeamsList
        teams={teams.page.content}
        pageInfo={teams.page}
        isLoading={teams.isLoading}
        isCompact={isNarrow}
        isMutating={teams.isMutating}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
        onView={openDetailModal}
        onEdit={openEditModal}
        onDelete={setTeamToDelete}
        onManageProject={openProjectAssignment}
        getAssignedProject={getAssignedProject}
      />

      <AdminTeamDetailModal
        open={isDetailOpen}
        team={teams.selectedTeam}
        isLoading={teams.isMutating}
        error={teams.error}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) teams.clearSelectedTeam();
        }}
      />

      <Modal open={isModalOpen} onOpenChange={closeModal}>
        <FormModalShell
          title={teams.selectedTeam ? 'Editar team' : 'Crear team'}
          description="Administra los datos base del team de colaboración institucional."
          className="max-w-[680px]"
        >
          <AdminTeamForm
            team={teams.selectedTeam}
            isSaving={teams.isMutating}
            onCancel={() => closeModal(false)}
            onSubmit={handleSubmit}
            onSuccess={() => closeModal(false)}
          />
        </FormModalShell>
      </Modal>

      <ConfirmationModal
        open={Boolean(teamToDelete)}
        title="Eliminar team"
        description={`Esta acción eliminará lógicamente el team "${teamToDelete?.name ?? ''}".`}
        confirmLabel="Eliminar"
        isConfirming={teams.isMutating}
        onOpenChange={(open) => {
          if (!open) setTeamToDelete(null);
        }}
        onConfirm={handleDelete}
      />

      {projectAssignment && (
        <AdminTeamProjectAssignmentModal
          open={Boolean(projectAssignment)}
          team={projectAssignment.team}
          currentProject={projectAssignment.currentProject}
          isSaving={teams.isMutating}
          onOpenChange={(open) => {
            if (!open) setProjectAssignment(null);
          }}
          onConfirm={handleProjectAssignment}
        />
      )}
    </PageWrapper>
  );
}
