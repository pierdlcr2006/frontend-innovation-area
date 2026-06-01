import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import type { AdminTeamSummary, PageResponse, TeamActivity, TeamInvitation, TeamInvitationCandidate, TeamInvitationRole, TeamMember } from '@domain';
import type { AdminTeamSearchParams, SearchUsersParams } from '@application/dtos';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

export type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export type TeamMembersManagementState = {
  team: AdminTeamSummary;
  members: TeamMember[];
} | null;

export type TeamInvitationsState = {
  team: AdminTeamSummary;
  invitations: TeamInvitation[];
} | null;

export type TeamActivityState = {
  team: AdminTeamSummary;
  activities: TeamActivity[];
} | null;

export function getTeamMemberUserId(member: TeamMember): string {
  return member.user?.id ?? member.userId ?? '';
}

/**
 * Use-case hook que encapsula toda la orquestación del board de invitaciones
 * de equipos admin (carga de equipos, candidatos, invitaciones, miembros y
 * actividad, más sus mutaciones). El componente sólo consume estado y acciones.
 */
export function useAdminTeamInvitations() {
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const [teamFilters, setTeamFilters] = useState<AdminTeamSearchParams>({
    page: 0,
    size: 8,
    sort: 'updatedAt,desc',
  });
  const [userFilters, setUserFilters] = useState<SearchUsersParams>({
    page: 0,
    size: 20,
    sort: 'fullName,asc',
  });
  const [candidatesPage, setCandidatesPage] = useState<PageResponse<TeamInvitationCandidate> | null>(null);
  const [teamsPage, setTeamsPage] = useState<PageResponse<AdminTeamSummary> | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<AdminTeamSummary | null>(null);
  const [selectedInvites, setSelectedInvites] = useState<Record<string, TeamInvitationRole>>({});
  const [teamInvitationsState, setTeamInvitationsState] = useState<TeamInvitationsState>(null);
  const [teamMembersManagementState, setTeamMembersManagementState] = useState<TeamMembersManagementState>(null);
  const [teamActivityState, setTeamActivityState] = useState<TeamActivityState>(null);
  const [isActivityLoading, setIsActivityLoading] = useState(false);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);
  const [isMembersManagementLoading, setIsMembersManagementLoading] = useState(false);
  const [isManageInvitationsLoading, setIsManageInvitationsLoading] = useState(false);
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [cancelingInvitationId, setCancelingInvitationId] = useState<string | null>(null);
  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const teams = teamsPage?.content ?? [];
  const candidates = candidatesPage?.content ?? [];
  const selectedCount = Object.keys(selectedInvites).length;

  const loadTeams = useCallback(
    (signal?: AbortSignal) => {
      if (!accessToken) return;
      setIsTeamsLoading(true);

      container.teams.search.execute(teamFilters, signal)
        .then((response) => setTeamsPage(response))
        .catch((error) => {
          if (signal?.aborted) return;
          setFeedback({
            type: 'error',
            message: error instanceof Error ? error.message : 'No se pudieron cargar los teams.',
          });
        })
        .finally(() => {
          if (!signal?.aborted) setIsTeamsLoading(false);
        });
    },
    [accessToken, teamFilters]
  );

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!accessToken) return undefined;
    const controller = new AbortController();
    loadTeams(controller.signal);
    return () => controller.abort();
  }, [accessToken, loadTeams]);

  useEffect(() => {
    if (!accessToken || !selectedTeam) return undefined;

    const controller = new AbortController();
    setIsUsersLoading(true);

    container.teams.searchInvitationCandidates.execute(selectedTeam.id, userFilters, controller.signal)
      .then((candidatesResponse) => {
        setCandidatesPage(candidatesResponse);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setFeedback({
          type: 'error',
          message: error instanceof Error ? error.message : 'No se pudo cargar la informacion para invitar usuarios.',
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsUsersLoading(false);
      });

    return () => controller.abort();
  }, [accessToken, selectedTeam, userFilters]);

  const updateTeamFilter = (patch: Partial<AdminTeamSearchParams>) => {
    setTeamFilters((current) => ({ ...current, ...patch, page: 0 }));
  };

  const updateUserFilter = (patch: Partial<SearchUsersParams>) => {
    setUserFilters((current) => ({ ...current, ...patch, page: 0 }));
  };

  const refreshTeamMembers = useCallback(
    async (team: AdminTeamSummary) => {
      if (!accessToken) return [];
      return container.teams.listMembers.execute(team.id);
    },
    [accessToken]
  );

  const openInviteModal = (team: AdminTeamSummary) => {
    setSelectedTeam(team);
    setSelectedInvites({});
    setCandidatesPage(null);
    setUserFilters((current) => ({ ...current, page: 0 }));
  };

  const closeInviteModal = (open: boolean) => {
    if (!open) {
      setSelectedTeam(null);
      setSelectedInvites({});
      setCandidatesPage(null);
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedInvites((current) => {
      if (current[userId]) {
        const next = { ...current };
        delete next[userId];
        return next;
      }
      return { ...current, [userId]: 'MEMBER' };
    });
  };

  const setUserRole = (userId: string, role: TeamInvitationRole) => {
    setSelectedInvites((current) => ({ ...current, [userId]: role }));
  };

  const handleBulkInvite = async () => {
    if (!accessToken || !selectedTeam) return;

    const members = Object.entries(selectedInvites).map(([userId, role]) => ({ userId, role }));
    if (members.length === 0) {
      setFeedback({ type: 'error', message: 'Selecciona al menos un usuario para enviar invitaciones.' });
      return;
    }

    setIsSendingBulk(true);
    try {
      await container.teams.inviteBulk.execute(selectedTeam.id, {
        members,
        message: 'Invitacion enviada desde la consola de administracion.',
        expiresInDays: 30,
      });
      const candidatesResponse = await container.teams.searchInvitationCandidates.execute(selectedTeam.id, userFilters);
      setCandidatesPage(candidatesResponse);
      setSelectedInvites({});
      setSelectedTeam(null);
      setCandidatesPage(null);
      setFeedback({ type: 'success', message: 'Invitaciones multiples enviadas correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudieron enviar las invitaciones multiples.',
      });
    } finally {
      setIsSendingBulk(false);
    }
  };

  const openMembersManagementModal = async (team: AdminTeamSummary) => {
    if (!accessToken) return;
    setIsMembersManagementLoading(true);
    setTeamMembersManagementState({ team, members: [] });

    try {
      const members = await refreshTeamMembers(team);
      setTeamMembersManagementState({ team, members });
    } catch (error) {
      setTeamMembersManagementState(null);
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo cargar la gestion de miembros del team.',
      });
    } finally {
      setIsMembersManagementLoading(false);
    }
  };

  const handleUpdateMemberRole = async (team: AdminTeamSummary, member: TeamMember, role: TeamInvitationRole) => {
    if (!accessToken || role === member.role) return;
    const memberUserId = getTeamMemberUserId(member);
    if (!memberUserId) {
      setFeedback({ type: 'error', message: 'No se pudo identificar al miembro seleccionado.' });
      return;
    }
    setUpdatingMemberId(member.id);

    try {
      await container.teams.updateMemberRole.execute(team.id, memberUserId, role);
      const members = await refreshTeamMembers(team);
      setTeamMembersManagementState((current) => (current?.team.id === team.id ? { ...current, members } : current));
      setFeedback({ type: 'success', message: 'Rol del miembro actualizado correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo actualizar el rol del miembro.',
      });
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const handleRemoveMember = async (team: AdminTeamSummary, member: TeamMember) => {
    if (!accessToken) return;
    const memberUserId = getTeamMemberUserId(member);
    if (!memberUserId) {
      setFeedback({ type: 'error', message: 'No se pudo identificar al miembro seleccionado.' });
      return;
    }
    setUpdatingMemberId(member.id);

    try {
      await container.teams.removeMember.execute(team.id, memberUserId);
      const members = await refreshTeamMembers(team);
      setTeamMembersManagementState((current) => (current?.team.id === team.id ? { ...current, members } : current));
      setFeedback({ type: 'success', message: 'Miembro quitado del team correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo quitar el miembro del team.',
      });
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const openTeamInvitationsModal = async (team: AdminTeamSummary) => {
    if (!accessToken) return;
    setIsManageInvitationsLoading(true);
    setTeamInvitationsState({ team, invitations: [] });

    try {
      const invitations = await container.teams.listInvitations.execute(team.id);
      setTeamInvitationsState({ team, invitations });
    } catch (error) {
      setTeamInvitationsState(null);
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudieron cargar las invitaciones del team.',
      });
    } finally {
      setIsManageInvitationsLoading(false);
    }
  };

  const openTeamActivityModal = async (team: AdminTeamSummary) => {
    if (!accessToken) return;
    setIsActivityLoading(true);
    setTeamActivityState({ team, activities: [] });

    try {
      const response = await container.teams.getActivity.execute(team.id);
      setTeamActivityState({ team, activities: response });
    } catch (error) {
      setTeamActivityState(null);
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudieron cargar las actividades del team.',
      });
    } finally {
      setIsActivityLoading(false);
    }
  };

  const handleCancelInvitation = async (invitation: TeamInvitation) => {
    if (!accessToken || !teamInvitationsState) return;
    const teamId = teamInvitationsState.team.id;
    setCancelingInvitationId(invitation.id);

    try {
      await container.teams.cancelInvitation.execute(teamId, invitation.id);

      // Close invitations modal
      setTeamInvitationsState(null);

      if (selectedTeam?.id === teamId) {
        const candidatesResponse = await container.teams.searchInvitationCandidates.execute(teamId, userFilters);
        setCandidatesPage(candidatesResponse);
      }

      setFeedback({ type: 'success', message: 'Invitacion pendiente cancelada correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo cancelar la invitacion pendiente.',
      });
    } finally {
      setCancelingInvitationId(null);
    }
  };

  return {
    // state
    teams,
    candidates,
    selectedCount,
    teamsPage,
    candidatesPage,
    selectedTeam,
    selectedInvites,
    teamInvitationsState,
    teamMembersManagementState,
    teamActivityState,
    teamFilters,
    userFilters,
    isTeamsLoading,
    isUsersLoading,
    isActivityLoading,
    isMembersManagementLoading,
    isManageInvitationsLoading,
    isSendingBulk,
    cancelingInvitationId,
    updatingMemberId,
    feedback,
    // setters consumed directly by presentation
    setFeedback,
    setTeamFilters,
    setSelectedTeam,
    setTeamInvitationsState,
    setTeamMembersManagementState,
    setTeamActivityState,
    // actions
    updateTeamFilter,
    updateUserFilter,
    openInviteModal,
    closeInviteModal,
    toggleUserSelection,
    setUserRole,
    handleBulkInvite,
    openMembersManagementModal,
    handleUpdateMemberRole,
    handleRemoveMember,
    openTeamInvitationsModal,
    openTeamActivityModal,
    handleCancelInvitation,
  };
}
