import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { isMobile, isTablet } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { Eye, Inbox, Mail, Pencil, Search, Send, Trash2, Users } from 'lucide-react';
import {
  cancelTeamInvitation,
  inviteTeamMembersBulk,
  listTeamInvitations,
  listTeamMembers,
  removeTeamMember,
  searchTeamInvitationCandidates,
  searchTeams,
  updateTeamMemberRole,
} from '../../features/admin/api/teamsApi';
import type {
  AdminTeamSearchParams,
  AdminTeamSummary,
  PageResponse,
  SearchUsersParams,
  TeamInvitation,
  TeamInvitationCandidate,
  TeamInvitationRole,
  TeamMember,
} from '../../features/admin/types';
import { useAuthStore } from '../../store/useAuthStore';
import { cn } from '../../lib/utils';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminStatusBadge } from './AdminStatusBadge';
import { AdminToolbar } from './AdminToolbar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Checkbox } from '../ui/Checkbox';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { SearchInput } from '../ui/SearchInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { Skeleton } from '../ui/Skeleton';

const TEAM_STATUSES = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'ARCHIVED', label: 'Archivado' },
  { value: 'INACTIVE', label: 'Inactivo' },
];

const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

const USER_TYPES = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'ADMIN', label: 'Administradores' },
  { value: 'COORDINATOR', label: 'Coordinadores' },
  { value: 'TEACHER', label: 'Docentes' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'STUDENT', label: 'Estudiantes' },
];

const TEAM_ROLE_OPTIONS: Array<{ value: TeamInvitationRole; label: string }> = [
  { value: 'CO_OWNER', label: 'Co-lider' },
  { value: 'MEMBER', label: 'Integrante' },
  { value: 'OWNER', label: 'Lider' },
  { value: 'MENTOR', label: 'Mentor' },
  { value: 'OBSERVER', label: 'Observador' },
  { value: 'REVIEWER', label: 'Revisor' },
];

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

type TeamDetailState = {
  team: AdminTeamSummary;
  members: TeamMember[];
} | null;

type TeamInvitationsState = {
  team: AdminTeamSummary;
  invitations: TeamInvitation[];
} | null;

type TeamMemberEditorState = {
  team: AdminTeamSummary;
  member: TeamMember;
} | null;

function toSelectValue(value?: string): string {
  return value && value.length > 0 ? value : 'all';
}

function fromSelectValue(value: string): string | undefined {
  return value === 'all' ? undefined : value;
}

function isPendingInvitation(invitation: TeamInvitation): boolean {
  return invitation.status.toUpperCase() === 'PENDING';
}

function isBlockingInvitation(status: string): boolean {
  return ['PENDING', 'ACCEPTED'].includes(status.toUpperCase());
}

function getCandidateInvitation(candidate: TeamInvitationCandidate): TeamInvitation | null {
  if (candidate.invitation) return candidate.invitation;
  if (!candidate.invitationId && !candidate.invitationStatus && !candidate.invitationRole && !candidate.alreadyInvited && !candidate.invited) {
    return null;
  }

  return {
    id: candidate.invitationId ?? candidate.id,
    invitedUserId: candidate.id,
    invitedUser: candidate,
    role: candidate.invitationRole ?? 'MEMBER',
    status: candidate.invitationStatus ?? 'PENDING',
  };
}

function isCandidateBlocked(candidate: TeamInvitationCandidate): boolean {
  const invitation = getCandidateInvitation(candidate);
  if (invitation) return isBlockingInvitation(invitation.status);
  return Boolean(candidate.alreadyInvited || candidate.invited);
}

function getRoleLabel(role?: string): string {
  return TEAM_ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role ?? 'Rol asignado';
}

function getTeamMemberUserId(member: TeamMember): string {
  return member.user?.id ?? member.userId ?? '';
}

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function AdminTeamInvitationsBoard() {
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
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
  const [detailState, setDetailState] = useState<TeamDetailState>(null);
  const [teamInvitationsState, setTeamInvitationsState] = useState<TeamInvitationsState>(null);
  const [teamMembersManagementState, setTeamMembersManagementState] = useState<TeamDetailState>(null);
  const [memberEditorState, setMemberEditorState] = useState<TeamMemberEditorState>(null);
  const [memberRoleDraft, setMemberRoleDraft] = useState<TeamInvitationRole>('MEMBER');
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isMembersManagementLoading, setIsMembersManagementLoading] = useState(false);
  const [isManageInvitationsLoading, setIsManageInvitationsLoading] = useState(false);
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [cancelingInvitationId, setCancelingInvitationId] = useState<string | null>(null);
  const [isMemberUpdating, setIsMemberUpdating] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const teams = teamsPage?.content ?? [];
  const candidates = candidatesPage?.content ?? [];
  const selectedCount = Object.keys(selectedInvites).length;

  const loadTeams = useCallback(
    (signal?: AbortSignal) => {
      if (!accessToken) return;
      setIsTeamsLoading(true);

      searchTeams(accessToken, teamFilters, signal)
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

    searchTeamInvitationCandidates(accessToken, selectedTeam.id, userFilters, controller.signal)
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
      return listTeamMembers(accessToken, team.id);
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
      await inviteTeamMembersBulk(accessToken, selectedTeam.id, {
        members,
        message: 'Invitacion enviada desde la consola de administracion.',
        expiresInDays: 30,
      });
      const candidatesResponse = await searchTeamInvitationCandidates(accessToken, selectedTeam.id, userFilters);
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

  const openDetailModal = async (team: AdminTeamSummary) => {
    if (!accessToken) return;
    setIsDetailLoading(true);
    setDetailState({ team, members: [] });

    try {
      const hydratedMembers = await refreshTeamMembers(team);
      setDetailState({ team, members: hydratedMembers });
    } catch (error) {
      setDetailState(null);
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo cargar el detalle del team.',
      });
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openMemberEditor = (team: AdminTeamSummary, member: TeamMember) => {
    setMemberEditorState({ team, member });
    setMemberRoleDraft(member.role);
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
        message: error instanceof Error ? error.message : 'No se pudieron cargar los miembros del team.',
      });
    } finally {
      setIsMembersManagementLoading(false);
    }
  };

  const handleUpdateMemberRole = async () => {
    if (!accessToken || !memberEditorState) return;
    const memberUserId = getTeamMemberUserId(memberEditorState.member);
    if (!memberUserId) {
      setFeedback({ type: 'error', message: 'No se pudo identificar al miembro seleccionado.' });
      return;
    }
    setIsMemberUpdating(true);

    try {
      await updateTeamMemberRole(accessToken, memberEditorState.team.id, memberUserId, memberRoleDraft);
      const members = await refreshTeamMembers(memberEditorState.team);
      setDetailState((current) => (current?.team.id === memberEditorState.team.id ? { team: memberEditorState.team, members } : current));
      setTeamMembersManagementState((current) => (current?.team.id === memberEditorState.team.id ? { team: memberEditorState.team, members } : current));
      setMemberEditorState((current) => (current ? { ...current, member: { ...current.member, role: memberRoleDraft } } : current));
      setFeedback({ type: 'success', message: 'Rol del miembro actualizado correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo actualizar el rol del miembro.',
      });
    } finally {
      setIsMemberUpdating(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!accessToken || !memberEditorState) return;
    const memberUserId = getTeamMemberUserId(memberEditorState.member);
    if (!memberUserId) {
      setFeedback({ type: 'error', message: 'No se pudo identificar al miembro seleccionado.' });
      return;
    }
    setIsMemberUpdating(true);

    try {
      await removeTeamMember(accessToken, memberEditorState.team.id, memberUserId);
      const members = await refreshTeamMembers(memberEditorState.team);
      setDetailState((current) => (current?.team.id === memberEditorState.team.id ? { team: memberEditorState.team, members } : current));
      setTeamMembersManagementState((current) => (current?.team.id === memberEditorState.team.id ? { team: memberEditorState.team, members } : current));
      setMemberEditorState(null);
      setFeedback({ type: 'success', message: 'Miembro quitado del team correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo quitar el miembro del team.',
      });
    } finally {
      setIsMemberUpdating(false);
    }
  };

  const openTeamInvitationsModal = async (team: AdminTeamSummary) => {
    if (!accessToken) return;
    setIsManageInvitationsLoading(true);
    setTeamInvitationsState({ team, invitations: [] });

    try {
      const invitations = await listTeamInvitations(accessToken, team.id);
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

  const handleCancelInvitation = async (invitation: TeamInvitation) => {
    if (!accessToken || !teamInvitationsState) return;
    setCancelingInvitationId(invitation.id);

    try {
      await cancelTeamInvitation(accessToken, teamInvitationsState.team.id, invitation.id);
      const invitations = await listTeamInvitations(accessToken, teamInvitationsState.team.id);

      setTeamInvitationsState((current) => (current ? { ...current, invitations } : current));

      if (selectedTeam?.id === teamInvitationsState.team.id) {
        const candidatesResponse = await searchTeamInvitationCandidates(accessToken, teamInvitationsState.team.id, userFilters);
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

  return (
    <div className="flex flex-col gap-[var(--space-5)]">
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
          value: teamFilters.search ?? '',
          placeholder: 'Buscar teams',
          onChange: (search) => updateTeamFilter({ search }),
        }}
        filters={[
          {
            ariaLabel: 'Filtrar teams por sede',
            value: toSelectValue(teamFilters.campusCode),
            placeholder: 'Sede',
            options: CAMPUSES,
            onChange: (value) => updateTeamFilter({ campusCode: fromSelectValue(value) }),
          },
          {
            ariaLabel: 'Filtrar teams por estado',
            value: toSelectValue(teamFilters.status),
            placeholder: 'Estado',
            options: TEAM_STATUSES,
            onChange: (value) => updateTeamFilter({ status: fromSelectValue(value) }),
          },
        ]}
      />

      <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {isTeamsLoading ? (
          Array.from({ length: isNarrow ? 4 : 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[180px] rounded-[var(--radius-xl)]" />
          ))
        ) : teams.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 2xl:col-span-4">
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title="Sin teams encontrados"
              description="Ajusta la busqueda o los filtros para encontrar un team disponible."
              minHeightClassName="min-h-[320px]"
            />
          </div>
        ) : (
          teams.map((team) => (
            <Card
              key={team.id}
              className="flex min-h-[180px] flex-col gap-[var(--space-3)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-elevated)] motion-reduce:hover:translate-y-0"
            >
              <div className="min-w-0">
                <h2 className="break-words text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">
                  {team.name}
                </h2>
                {team.description && (
                  <p className="mt-1 break-words text-[length:var(--text-xs)] font-semibold leading-5 text-[var(--text-muted)]">
                    {team.description}
                  </p>
                )}
                {team.tags && team.tags.length > 0 && (
                  <div className="mt-[var(--space-3)] flex flex-wrap gap-[var(--space-2)]">
                    {team.tags.map((tag) => (
                      <Badge key={tag} variant="neutral" size="sm" appearance="soft">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)]">
                <Button
                  type="button"
                  variant="navy"
                  size="sm"
                  onClick={() => openInviteModal(team)}
                  className="min-h-11 px-[var(--space-4)] normal-case tracking-normal"
                >
                  <Users size={15} aria-hidden="true" />
                  Asignar miembros
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void openDetailModal(team)}
                  aria-label={`Ver detalle de ${team.name}`}
                  className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                >
                  <Eye size={17} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void openTeamInvitationsModal(team)}
                  aria-label={`Ver invitaciones de ${team.name}`}
                  className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                >
                  <Mail size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void openMembersManagementModal(team)}
                  aria-label={`Editar miembros de ${team.name}`}
                  className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                >
                  <Pencil size={16} aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </section>

      <div className="flex flex-col gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
          {teamsPage ? `${teamsPage.totalElements} teams` : 'Cargando teams'}
        </p>
        <div className="flex gap-[var(--space-2)]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={teamsPage?.first ?? true}
            onClick={() => setTeamFilters((current) => ({ ...current, page: Math.max((current.page ?? 0) - 1, 0) }))}
            className="min-h-11 normal-case tracking-normal"
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={teamsPage?.last ?? true}
            onClick={() => setTeamFilters((current) => ({ ...current, page: (current.page ?? 0) + 1 }))}
            className="min-h-11 normal-case tracking-normal"
          >
            Siguiente
          </Button>
        </div>
      </div>

      <Modal open={Boolean(selectedTeam)} onOpenChange={closeInviteModal}>
        <ModalContent className="max-w-[960px] p-0">
          <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
            <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Asignar miembros a {selectedTeam?.name ?? 'team'}
            </ModalTitle>
            <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Selecciona usuarios y define el rol con el que recibiran la invitacion.
            </ModalDescription>
          </ModalHeader>

          <div data-modal-step className="flex min-h-0 flex-1 flex-col gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)]">
            <div className="grid grid-cols-1 gap-[var(--space-3)] lg:grid-cols-[minmax(0,1fr)_220px]">
              <SearchInput
                value={userFilters.search ?? ''}
                onChange={(event) => updateUserFilter({ search: event.target.value })}
                onClear={() => updateUserFilter({ search: undefined })}
                placeholder="Buscar miembros"
                className="h-12 rounded-[var(--radius-lg)] bg-[var(--surface-base)]"
              />
              <Select value={toSelectValue(userFilters.userType)} onValueChange={(value) => updateUserFilter({ userType: fromSelectValue(value) })}>
                <SelectTrigger
                  aria-label="Filtrar usuarios por tipo"
                  className="h-12 rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                >
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  {USER_TYPES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="max-h-[54vh] min-h-[320px] overflow-y-auto pr-1">
              {isUsersLoading ? (
                <div className="space-y-[var(--space-3)]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Skeleton key={index} className="h-[76px] rounded-[var(--radius-lg)]" />
                  ))}
                </div>
              ) : candidates.length === 0 ? (
                <AdminEmptyState
                  icon={<Search size={24} aria-hidden="true" />}
                  title="Sin usuarios encontrados"
                  description="Ajusta la busqueda para encontrar usuarios disponibles."
                  minHeightClassName="min-h-[300px]"
                />
              ) : (
                <div className="space-y-[var(--space-3)]">
                  {candidates.map((user) => {
                    const existingInvitation = getCandidateInvitation(user);
                    const isBlocked = isCandidateBlocked(user);
                    const selectedRole = selectedInvites[user.id];
                    const isSelected = Boolean(selectedRole);

                    return (
                      <div
                        key={user.id}
                        className={cn(
                          'grid grid-cols-1 gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)] transition-colors md:grid-cols-[36px_minmax(0,1fr)_220px] md:items-center',
                          isSelected && !isBlocked && 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)]',
                          isBlocked && 'border-[var(--color-brand-500)] bg-[var(--color-brand-500)]'
                        )}
                      >
                        <label className="flex min-h-9 items-center justify-start md:justify-center">
                          <Checkbox
                            checked={isSelected || isBlocked}
                            disabled={isBlocked}
                            onChange={() => toggleUserSelection(user.id)}
                            aria-label={`Seleccionar ${user.fullName}`}
                          />
                        </label>

                        <div className="min-w-0">
                          <p className={cn(
                            'break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]',
                            isBlocked && 'text-[var(--text-inverse)]'
                          )}>
                            {user.fullName}
                          </p>
                          <p className={cn(
                            'break-all text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]',
                            isBlocked && 'text-[var(--text-inverse)]/80'
                          )}>
                            {user.institutionalEmail}
                          </p>
                          <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-2)]">
                            <Badge variant="neutral" size="sm" appearance="soft">
                              {user.userType}
                            </Badge>
                            {existingInvitation && (
                              <>
                                <AdminStatusBadge status={existingInvitation.status} size="sm" />
                                <Badge variant="role" size="sm" appearance="soft">
                                  {getRoleLabel(existingInvitation.role)}
                                </Badge>
                              </>
                            )}
                          </div>
                        </div>

                        <Select
                          value={existingInvitation?.role ?? selectedRole ?? ''}
                          disabled={isBlocked || isSendingBulk}
                          onValueChange={(role) => setUserRole(user.id, role)}
                        >
                          <SelectTrigger
                            aria-label={`Definir rol para ${user.fullName}`}
                            className="h-11 rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                          >
                            <SelectValue placeholder="Seleccionar rol" />
                          </SelectTrigger>
                          <SelectContent>
                            {TEAM_ROLE_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div data-modal-step className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
              {candidatesPage ? `${candidatesPage.totalElements} usuarios disponibles · ${selectedCount} seleccionados` : 'Cargando usuarios'}
            </p>
            <div className="flex flex-col-reverse gap-[var(--space-2)] sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="outlined"
                size="sm"
                disabled={isSendingBulk}
                onClick={() => setSelectedTeam(null)}
                className="min-h-11 px-[var(--space-5)] normal-case tracking-normal"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="navy"
                size="sm"
                disabled={isSendingBulk || selectedCount === 0}
                onClick={() => void handleBulkInvite()}
                className="min-h-11 px-[var(--space-5)] normal-case tracking-normal"
              >
                <Send size={15} aria-hidden="true" />
                {isSendingBulk ? 'Enviando' : 'Enviar invitacion multiple'}
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>

      <Modal open={Boolean(teamInvitationsState)} onOpenChange={(open) => !open && setTeamInvitationsState(null)}>
        <ModalContent className="max-w-[780px] p-0">
          <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
            <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Invitaciones de {teamInvitationsState?.team.name ?? 'team'}
            </ModalTitle>
            <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Revisa las invitaciones enviadas y cancela las pendientes cuando sea necesario.
            </ModalDescription>
          </ModalHeader>

          <div data-modal-step className="max-h-[70vh] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
            <DetailList
              title="Invitaciones enviadas"
              emptyTitle="Sin invitaciones"
              emptyDescription="Este team aun no tiene invitaciones registradas."
              isLoading={isManageInvitationsLoading}
              items={teamInvitationsState?.invitations ?? []}
              renderItem={(invitation) => (
                <DetailRow
                  key={invitation.id}
                  title={invitation.invitedUser?.fullName ?? invitation.invitedUserId}
                  subtitle={invitation.invitedUser?.institutionalEmail ?? `Expira: ${formatDate(invitation.expiresAt)}`}
                  badges={[
                    <AdminStatusBadge key="status" status={invitation.status} size="sm" />,
                    <Badge key="role" variant="role" size="sm" appearance="soft">{getRoleLabel(invitation.role)}</Badge>,
                  ]}
                  action={isPendingInvitation(invitation) ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={cancelingInvitationId === invitation.id}
                      onClick={() => void handleCancelInvitation(invitation)}
                      className="min-h-11 px-[var(--space-4)] normal-case tracking-normal"
                    >
                      {cancelingInvitationId === invitation.id ? 'Cancelando' : 'Cancelar'}
                    </Button>
                  ) : undefined}
                />
              )}
            />
          </div>
        </ModalContent>
      </Modal>

      <Modal open={Boolean(detailState)} onOpenChange={(open) => !open && setDetailState(null)}>
        <ModalContent className="max-w-[860px] p-0">
          <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
            <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Detalle de {detailState?.team.name ?? 'team'}
            </ModalTitle>
            <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Miembros activos del grupo.
            </ModalDescription>
          </ModalHeader>

          <div data-modal-step className="max-h-[70vh] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
            <DetailList
              title="Miembros del grupo"
              emptyTitle="Sin miembros activos"
              emptyDescription="Aun no hay usuarios aceptados dentro de este team."
              isLoading={isDetailLoading}
              items={(detailState?.members ?? []).filter((member) => member.active)}
              renderItem={(member) => (
                <DetailRow
                  key={member.id}
                  title={member.user?.fullName ?? 'Usuario no disponible'}
                  subtitle={member.user?.institutionalEmail ?? `ID: ${getTeamMemberUserId(member)}`}
                  badges={[
                    <Badge key="joined" variant="neutral" size="sm" appearance="soft">Ingreso: {formatDate(member.joinedAt)}</Badge>,
                    <Badge key="role" variant="role" size="sm" appearance="soft">{getRoleLabel(member.role)}</Badge>,
                  ]}
                />
              )}
            />
          </div>
        </ModalContent>
      </Modal>

      <Modal open={Boolean(teamMembersManagementState)} onOpenChange={(open) => !open && setTeamMembersManagementState(null)}>
        <ModalContent className="max-w-[860px] p-0">
          <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
            <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Editar miembros de {teamMembersManagementState?.team.name ?? 'team'}
            </ModalTitle>
            <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Cambia roles internos o quita miembros activos del grupo.
            </ModalDescription>
          </ModalHeader>

          <div data-modal-step className="max-h-[70vh] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
            <DetailList
              title="Miembros editables"
              emptyTitle="Sin miembros activos"
              emptyDescription="Aun no hay usuarios aceptados dentro de este team."
              isLoading={isMembersManagementLoading}
              items={(teamMembersManagementState?.members ?? []).filter((member) => member.active)}
              renderItem={(member) => (
                <DetailRow
                  key={member.id}
                  title={member.user?.fullName ?? 'Usuario no disponible'}
                  subtitle={member.user?.institutionalEmail ?? `ID: ${getTeamMemberUserId(member)}`}
                  badges={[
                    <Badge key="joined" variant="neutral" size="sm" appearance="soft">Ingreso: {formatDate(member.joinedAt)}</Badge>,
                    <Badge key="role" variant="role" size="sm" appearance="soft">{getRoleLabel(member.role)}</Badge>,
                  ]}
                  action={
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => teamMembersManagementState && openMemberEditor(teamMembersManagementState.team, member)}
                      aria-label={`Editar miembro ${member.user?.fullName ?? getTeamMemberUserId(member)}`}
                      className="min-h-11 min-w-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] px-0 text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </Button>
                  }
                />
              )}
            />
          </div>
        </ModalContent>
      </Modal>

      <Modal open={Boolean(memberEditorState)} onOpenChange={(open) => !open && setMemberEditorState(null)}>
        <ModalContent className="max-w-[560px] p-0">
          <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
            <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
              Editar miembro
            </ModalTitle>
            <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
              Cambia el rol interno o quita a este usuario del team.
            </ModalDescription>
          </ModalHeader>

          <div data-modal-step className="flex flex-col gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)]">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
              <p className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">
                {memberEditorState?.member.user?.fullName ?? 'Usuario no disponible'}
              </p>
              <p className="mt-1 break-all text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                {memberEditorState?.member.user?.institutionalEmail ?? `ID: ${memberEditorState ? getTeamMemberUserId(memberEditorState.member) : ''}`}
              </p>
            </div>

            <div className="flex flex-col gap-[var(--space-2)]">
              <label className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-secondary)]">
                Rol del miembro
              </label>
              <Select
                value={memberRoleDraft}
                disabled={isMemberUpdating}
                onValueChange={(role) => setMemberRoleDraft(role)}
              >
                <SelectTrigger
                  aria-label="Seleccionar rol del miembro"
                  className="h-12 rounded-[var(--radius-lg)] border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                >
                  <SelectValue placeholder="Seleccionar rol" />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div data-modal-step className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isMemberUpdating}
              onClick={() => void handleRemoveMember()}
              className="min-h-11 px-[var(--space-5)] normal-case tracking-normal"
            >
              <Trash2 size={15} aria-hidden="true" />
              Quitar miembro
            </Button>
            <div className="flex flex-col-reverse gap-[var(--space-2)] sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="outlined"
                size="sm"
                disabled={isMemberUpdating}
                onClick={() => setMemberEditorState(null)}
                className="min-h-11 px-[var(--space-5)] normal-case tracking-normal"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="navy"
                size="sm"
                disabled={isMemberUpdating || memberRoleDraft === memberEditorState?.member.role}
                onClick={() => void handleUpdateMemberRole()}
                className="min-h-11 px-[var(--space-5)] normal-case tracking-normal"
              >
                {isMemberUpdating ? 'Guardando' : 'Guardar rol'}
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>

    </div>
  );
}

function DetailList<T>({
  title,
  emptyTitle,
  emptyDescription,
  isLoading,
  items,
  renderItem,
}: {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  isLoading: boolean;
  items: T[];
  renderItem: (item: T) => ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
      <h3 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
        {title}
      </h3>
      <div className="mt-[var(--space-3)] space-y-[var(--space-3)]">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-[76px] rounded-[var(--radius-lg)]" />
          ))
        ) : items.length === 0 ? (
          <AdminEmptyState
            icon={<Inbox size={22} aria-hidden="true" />}
            title={emptyTitle}
            description={emptyDescription}
            minHeightClassName="min-h-[220px]"
          />
        ) : (
          items.map(renderItem)
        )}
      </div>
    </section>
  );
}

function DetailRow({
  title,
  subtitle,
  badges,
  action,
}: {
  title: string;
  subtitle: string;
  badges: ReactNode[];
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)]">
      <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="break-all text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
            {title}
          </p>
          <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
            {subtitle}
          </p>
          <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-2)]">
            {badges}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
