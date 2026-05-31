import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { Plus } from 'lucide-react';
import { AdminDetailModal } from '../../../components/admin/AdminDetailModal';
import { AdminFormModal } from '../../../components/admin/AdminFormModal';
import { AdminTeamProjectAssignmentModal } from '../../../components/admin/AdminTeamProjectAssignmentModal';
import { AdminTable } from '../../../components/admin/AdminTable';
import { AdminToolbar } from '../../../components/admin/AdminToolbar';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ConfirmationModal } from '../../../components/ui/ConfirmationModal';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import { useAdminTeams } from '../hooks/useAdminTeams';
import { translateTeamError } from '../../../lib/errorMessages';
import type { AdminProjectSummary, AdminTeamSearchParams, AdminTeamSummary, CreateTeamPayload } from '../types';

const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const TEAM_STATUSES = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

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
    try {
      if (teams.selectedTeam?.id) {
        const updated = await teams.updateTeam(teams.selectedTeam.id, payload);
        setFeedback({ type: 'success', message: 'Team actualizado correctamente.' });
        return updated;
      }
      const created = await teams.createTeam(payload);
      setFeedback({ type: 'success', message: 'Team creado correctamente.' });
      return created;
    } catch (error) {
      closeModal(false);
      setFeedback({
        type: 'error',
        message: translateTeamError(error, teams.selectedTeam?.id ? 'update' : 'create'),
      });
      return null;
    }
  };

  const closeModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) teams.clearSelectedTeam();
  };

  const handleDelete = async () => {
    if (!teamToDelete) return;
    try {
      await teams.deleteTeam(teamToDelete.id);
      setFeedback({ type: 'success', message: 'Team eliminado correctamente.' });
    } catch (error) {
      setFeedback({ type: 'error', message: translateTeamError(error, 'delete') });
    } finally {
      setTeamToDelete(null);
    }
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
    try {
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
    } catch (error) {
      setProjectAssignment(null);
      setFeedback({ type: 'error', message: translateTeamError(error, 'project') });
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Consola de Control', href: '/dashboard' },
        { label: 'Teams & Collaboration' },
        { label: 'Equipos', active: true },
      ]}
      className="pb-20"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminToolbar
        search={{
          ariaLabel: 'Buscar teams',
          value: filters.search ?? '',
          placeholder: 'Buscar teams por nombre o descripción',
          onChange: (search) => setFilters((current) => ({ ...current, search, page: 0 })),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar teams por sede',
            value: filters.campusCode || 'all',
            placeholder: 'Sede',
            options: CAMPUSES,
            onChange: (value) => setFilters((current) => ({ ...current, campusCode: value === 'all' ? undefined : value, page: 0 })),
          },
          {
            ariaLabel: 'Filtrar teams por estado',
            value: filters.status || 'all',
            placeholder: 'Estado',
            options: TEAM_STATUSES,
            onChange: (value) => setFilters((current) => ({ ...current, status: value === 'all' ? undefined : value, page: 0 })),
          },
        ]}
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
        extraFilters={(
          <>
            <Input
              aria-label="Filtrar teams por miembro"
              value={filters.memberId ?? ''}
              onChange={(e) => setFilters((current) => ({ ...current, memberId: e.target.value || undefined, page: 0 }))}
              placeholder="memberId"
              className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
            <Input
              aria-label="Filtrar teams por proyecto"
              value={filters.projectId ?? ''}
              onChange={(e) => setFilters((current) => ({ ...current, projectId: e.target.value || undefined, page: 0 }))}
              placeholder="projectId"
              className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
            <Input
              aria-label="Filtrar teams por tag"
              value={filters.tag ?? ''}
              onChange={(e) => setFilters((current) => ({ ...current, tag: e.target.value || undefined, page: 0 }))}
              placeholder="tag"
              className="h-[46px] rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </>
        )}
      />

      <AdminTable
        type="teams"
        items={teams.page.content}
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

      <AdminDetailModal
        open={isDetailOpen}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) teams.clearSelectedTeam();
        }}
        type="team"
        isLoading={teams.isMutating}
        error={teams.error}
        summary={teams.page.content.find((t) => t.id === teams.selectedTeam?.id) ?? null}
        detail={teams.selectedTeam}
      />

      <AdminFormModal
        open={isModalOpen}
        onOpenChange={closeModal}
        type="team"
        initialData={teams.selectedTeam}
        isSaving={teams.isMutating}
        onSubmit={handleSubmit}
      />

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
