import { useCallback, useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { isMobile, isTablet } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { ChevronDown, GripVertical, Inbox, Mail, RefreshCw, UserPlus, Users } from 'lucide-react';
import { cancelTeamInvitation, inviteTeamMember, listTeamInvitations, searchTeams } from '../../features/admin/api/teamsApi';
import { searchUsers } from '../../features/admin/api/usersApi';
import type {
  AdminTeamSearchParams,
  AdminTeamSummary,
  PageResponse,
  SearchUsersParams,
  TeamInvitation,
  UserSummary,
} from '../../features/admin/types';
import { useAuthStore } from '../../store/useAuthStore';
import { cn } from '../../lib/utils';
import { AdminEmptyState } from './AdminEmptyState';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { Input } from '../ui/Input';
import { SearchInput } from '../ui/SearchInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Skeleton } from '../ui/Skeleton';

const USER_TYPES = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'STUDENT', label: 'Estudiantes' },
  { value: 'TEACHER', label: 'Docentes' },
  { value: 'COORDINATOR', label: 'Coordinadores' },
  { value: 'ADMIN', label: 'Administradores' },
  { value: 'STAFF', label: 'Staff' },
];

const TEAM_STATUSES = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

const CAMPUSES = [
  { value: 'all', label: 'Todas las sedes' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'CD'
  );
}

function isCancelableInvitation(status: string): boolean {
  return status.toUpperCase() === 'PENDING';
}

function isBlockingInvitation(status: string): boolean {
  return ['PENDING', 'ACCEPTED'].includes(status.toUpperCase());
}

function isVisibleInvitation(status: string): boolean {
  return !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(status.toUpperCase());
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

function toSelectValue(value?: string): string {
  return value && value.length > 0 ? value : 'all';
}

function fromSelectValue(value: string): string | undefined {
  return value === 'all' ? undefined : value;
}

function getUserDisplayName(user?: UserSummary): string {
  return user?.fullName ?? 'Usuario invitado';
}

function getUserDisplayEmail(user?: UserSummary, invitation?: TeamInvitation): string {
  return user?.institutionalEmail ?? invitation?.invitedUserId ?? 'Sin correo disponible';
}

export function AdminTeamInvitationsBoard() {
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const [userFilters, setUserFilters] = useState<SearchUsersParams>({
    page: 0,
    size: 20,
    sort: 'lastName,asc',
  });
  const [teamFilters, setTeamFilters] = useState<AdminTeamSearchParams>({
    page: 0,
    size: 8,
    sort: 'updatedAt,desc',
  });
  const [usersPage, setUsersPage] = useState<PageResponse<UserSummary> | null>(null);
  const [teamsPage, setTeamsPage] = useState<PageResponse<AdminTeamSummary> | null>(null);
  const [invitationsByTeam, setInvitationsByTeam] = useState<Record<string, TeamInvitation[]>>({});
  const [openTeamIds, setOpenTeamIds] = useState<Set<string>>(() => new Set());
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);
  const [invitingTeamId, setInvitingTeamId] = useState<string | null>(null);
  const [cancelingInvitationId, setCancelingInvitationId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const users = usersPage?.content ?? [];
  const teams = teamsPage?.content ?? [];
  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!accessToken) return undefined;

    const controller = new AbortController();
    setIsUsersLoading(true);

    searchUsers(accessToken, userFilters, controller.signal)
      .then((response) => setUsersPage(response))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setFeedback({
          type: 'error',
          message: error instanceof Error ? error.message : 'No se pudo cargar la lista de usuarios.',
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsUsersLoading(false);
      });

    return () => controller.abort();
  }, [accessToken, userFilters]);

  useEffect(() => {
    if (!accessToken) return undefined;

    const controller = new AbortController();
    setIsTeamsLoading(true);

    searchTeams(accessToken, teamFilters, controller.signal)
      .then(async (response) => {
        setTeamsPage(response);
        setOpenTeamIds(new Set(response.content.map((team) => team.id)));
        const invitationEntries = await Promise.all(
          response.content.map(async (team) => {
            const invitations = await listTeamInvitations(accessToken, team.id, controller.signal);
            return [team.id, invitations] as const;
          })
        );

        if (!controller.signal.aborted) {
          setInvitationsByTeam((current) => ({ ...current, ...Object.fromEntries(invitationEntries) }));
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setFeedback({
          type: 'error',
          message: error instanceof Error ? error.message : 'No se pudieron cargar los teams.',
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsTeamsLoading(false);
      });

    return () => controller.abort();
  }, [accessToken, teamFilters]);

  const refreshTeamInvitations = useCallback(
    async (teamId: string) => {
      if (!accessToken) return;
      const invitations = await listTeamInvitations(accessToken, teamId);
      setInvitationsByTeam((current) => ({ ...current, [teamId]: invitations }));
    },
    [accessToken]
  );

  const updateUserFilter = (patch: Partial<SearchUsersParams>) => {
    setUserFilters((current) => ({ ...current, ...patch, page: 0 }));
  };

  const updateTeamFilter = (patch: Partial<AdminTeamSearchParams>) => {
    setTeamFilters((current) => ({ ...current, ...patch, page: 0 }));
  };

  const toggleTeam = (teamId: string) => {
    setOpenTeamIds((current) => {
      const next = new Set(current);
      if (next.has(teamId)) {
        next.delete(teamId);
      } else {
        next.add(teamId);
      }
      return next;
    });
  };

  const handleInvite = async (teamId: string, userId: string) => {
    if (!accessToken) return;

    const user = usersById.get(userId);
    const teamInvitations = invitationsByTeam[teamId] ?? [];
    const existing = teamInvitations.find(
      (invitation) => invitation.invitedUserId === userId && isBlockingInvitation(invitation.status)
    );

    if (existing) {
      setFeedback({
        type: 'error',
        message: 'Este usuario ya tiene una invitación activa o ya aceptada en el team.',
      });
      return;
    }

    setInvitingTeamId(teamId);
    try {
      await inviteTeamMember(accessToken, teamId, {
        invitedUserId: userId,
        role: 'MEMBER',
        message: 'Invitación enviada desde la consola de participantes.',
        expiresInDays: 30,
      });
      await refreshTeamInvitations(teamId);
      setOpenTeamIds((current) => new Set(current).add(teamId));
      setFeedback({
        type: 'success',
        message: `${getUserDisplayName(user)} recibió una invitación para unirse al team.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo enviar la invitación.',
      });
    } finally {
      setInvitingTeamId(null);
    }
  };

  const handleDragEnd = (result: DropResult) => {
    const teamId = result.destination?.droppableId.replace('team:', '');
    const userId = result.draggableId.replace('user:', '');

    if (!result.destination || !teamId || !userId) return;
    void handleInvite(teamId, userId);
  };

  const handleCancelInvitation = async (teamId: string, invitation: TeamInvitation) => {
    if (!accessToken) return;

    setCancelingInvitationId(invitation.id);
    try {
      await cancelTeamInvitation(accessToken, teamId, invitation.id);
      await refreshTeamInvitations(teamId);
      setFeedback({ type: 'success', message: 'Invitación pendiente cancelada correctamente.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo cancelar la invitación.',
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

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className={cn('grid gap-[var(--space-5)]', isNarrow ? 'grid-cols-1' : 'grid-cols-[minmax(320px,0.9fr)_minmax(420px,1.1fr)]')}>
          <Card className="flex min-h-[640px] flex-col gap-[var(--space-4)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)]">
            <section className="flex flex-col gap-[var(--space-3)]">
              <div className="flex items-center justify-between gap-[var(--space-3)]">
                <div>
                  <p className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                    Lista de usuarios
                  </p>
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)]">
                    Arrastra un usuario hacia un team para enviarle invitación.
                  </p>
                </div>
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-700)]">
                  <Users size={18} aria-hidden="true" />
                </div>
              </div>

              <SearchInput
                value={userFilters.search ?? ''}
                onChange={(event) => updateUserFilter({ search: event.target.value })}
                onClear={() => updateUserFilter({ search: undefined })}
                placeholder="Buscar usuarios por nombre o correo"
              />

              <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2">
                <Select value={toSelectValue(userFilters.userType)} onValueChange={(value) => updateUserFilter({ userType: fromSelectValue(value) })}>
                  <SelectTrigger variant="outline" size="lg" aria-label="Filtrar por tipo de usuario">
                    <SelectValue placeholder="Tipo de usuario" />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_TYPES.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  aria-label="Filtrar usuarios por carrera"
                  className="h-12 rounded-xl border-[var(--border-default)] bg-[var(--surface-base)] text-sm placeholder:text-[var(--text-muted)]"
                  placeholder="careerCode"
                  value={userFilters.careerCode ?? ''}
                  onChange={(event) => updateUserFilter({ careerCode: event.target.value || undefined })}
                />
              </div>
            </section>

            <Droppable droppableId="users" isDropDisabled>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="flex flex-1 flex-col gap-[var(--space-3)] overflow-y-auto pr-1">
                  {isUsersLoading ? (
                    Array.from({ length: 6 }).map((_, index) => (
                      <Skeleton key={index} className="h-[76px] rounded-[var(--radius-lg)]" />
                    ))
                  ) : users.length === 0 ? (
                    <AdminEmptyState
                      icon={<Inbox size={24} aria-hidden="true" />}
                      title="Sin usuarios encontrados"
                      description="Ajusta los filtros de búsqueda para encontrar participantes disponibles."
                      minHeightClassName="min-h-[260px]"
                    />
                  ) : (
                    users.map((user, index) => (
                      <Draggable key={user.id} draggableId={`user:${user.id}`} index={index}>
                        {(dragProvided, snapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                            className={cn(
                              'flex min-h-[76px] items-center gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--border-accent)]',
                              snapshot.isDragging && 'border-[var(--color-accent-400)] shadow-[var(--shadow-elevated)]'
                            )}
                          >
                            <GripVertical size={18} className="shrink-0 text-[var(--text-disabled)]" aria-hidden="true" />
                            <Avatar
                              fallback={getInitials(user.fullName)}
                              size="sm"
                              className="border-[var(--border-subtle)] bg-[var(--surface-subtle)]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
                                {user.fullName}
                              </p>
                              <p className="truncate text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                                {user.institutionalEmail}
                              </p>
                              <div className="mt-1 flex flex-wrap gap-[var(--space-1)]">
                                <Badge
                                  appearance="feedback"
                                  size="sm"
                                  variant={user.status === 'ACTIVE' ? 'success' : 'neutral'}
                                >
                                  {user.status}
                                </Badge>
                                {user.campusCode && (
                                  <Badge
                                    appearance="feedback"
                                    size="sm"
                                    variant="info"
                                  >
                                    {user.campusCode}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>

            <div className="flex flex-col gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
                {usersPage ? `${usersPage.totalElements} usuarios` : 'Cargando usuarios'}
              </p>
              <div className="flex gap-[var(--space-2)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={usersPage?.first ?? true}
                  onClick={() => setUserFilters((current) => ({ ...current, page: Math.max((current.page ?? 0) - 1, 0) }))}
                  className="min-h-11 normal-case tracking-normal"
                >
                  Anterior
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={usersPage?.last ?? true}
                  onClick={() => setUserFilters((current) => ({ ...current, page: (current.page ?? 0) + 1 }))}
                  className="min-h-11 normal-case tracking-normal"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </Card>

          <Card className="flex min-h-[640px] flex-col gap-[var(--space-4)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)]">
            <section className="flex flex-col gap-[var(--space-3)]">
              <div className="flex items-center justify-between gap-[var(--space-3)]">
                <div>
                  <p className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                    Cajones de teams
                  </p>
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)]">
                    Abre un team y suelta usuarios para registrar invitaciones.
                  </p>
                </div>
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-info-bg)] text-[var(--color-info)]">
                  <UserPlus size={18} aria-hidden="true" />
                </div>
              </div>

              <SearchInput
                value={teamFilters.search ?? ''}
                onChange={(event) => updateTeamFilter({ search: event.target.value })}
                onClear={() => updateTeamFilter({ search: undefined })}
                placeholder="Buscar teams por nombre o descripción"
              />

              <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2">
                <Select value={toSelectValue(teamFilters.campusCode)} onValueChange={(value) => updateTeamFilter({ campusCode: fromSelectValue(value) })}>
                  <SelectTrigger variant="outline" size="lg" aria-label="Filtrar teams por sede">
                    <SelectValue placeholder="Sede" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAMPUSES.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={toSelectValue(teamFilters.status)} onValueChange={(value) => updateTeamFilter({ status: fromSelectValue(value) })}>
                  <SelectTrigger variant="outline" size="lg" aria-label="Filtrar teams por estado">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAM_STATUSES.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </section>

            <div className="flex flex-1 flex-col gap-[var(--space-3)] overflow-y-auto pr-1">
              {isTeamsLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-[132px] rounded-[var(--radius-lg)]" />
                ))
              ) : teams.length === 0 ? (
                <AdminEmptyState
                  icon={<Inbox size={24} aria-hidden="true" />}
                  title="Sin teams encontrados"
                  description="Ajusta los filtros para encontrar el cajón donde quieres invitar participantes."
                  minHeightClassName="min-h-[300px]"
                />
              ) : (
                teams.map((team) => {
                  const isOpen = openTeamIds.has(team.id);
                  const invitations = invitationsByTeam[team.id] ?? [];
                  const visibleInvitations = invitations.filter((invitation) => isVisibleInvitation(invitation.status));
                  const pendingCount = visibleInvitations.filter((invitation) => invitation.status.toUpperCase() === 'PENDING').length;

                  return (
                    <div key={team.id} className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)]">
                      <Button
                        type="button"
                        variant="ghost"
                        fullWidth
                        onClick={() => toggleTeam(team.id)}
                        className="h-auto min-h-[88px] justify-between rounded-none bg-[var(--surface-base)] px-[var(--space-4)] py-[var(--space-3)] text-[var(--text-primary)] normal-case tracking-normal hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
                      >
                        <span className="flex min-w-0 items-center gap-[var(--space-3)] text-left">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-primary)]">
                            <Users size={18} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
                              {team.name}
                            </span>
                            <span className="mt-1 flex flex-wrap gap-[var(--space-1)]">
                              {team.campusCode && (
                                <Badge
                                  appearance="feedback"
                                  size="sm"
                                  variant="info"
                                >
                                  {team.campusCode}
                                </Badge>
                              )}
                              {team.status && (
                                <Badge
                                  appearance="feedback"
                                  size="sm"
                                  variant={team.status === 'ACTIVE' ? 'success' : 'neutral'}
                                >
                                  {team.status}
                                </Badge>
                              )}
                              <Badge
                                appearance="feedback"
                                size="sm"
                                variant={pendingCount > 0 ? 'warning' : 'neutral'}
                              >
                                {pendingCount} pendientes
                              </Badge>
                            </span>
                          </span>
                        </span>
                        <ChevronDown
                          size={18}
                          className={cn('shrink-0 text-[var(--text-muted)] transition-transform', isOpen && 'rotate-180')}
                          aria-hidden="true"
                        />
                      </Button>

                      {isOpen && (
                        <Droppable droppableId={`team:${team.id}`}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={cn(
                                'border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-[var(--space-3)] transition-colors',
                                snapshot.isDraggingOver && 'bg-[var(--color-info-bg)] ring-2 ring-[var(--border-accent)]'
                              )}
                            >
                              <div className="mb-[var(--space-3)] flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)]">
                                <p className="text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
                                  Suelta aquí para enviar invitación como MEMBER.
                                </p>
                                {invitingTeamId === team.id && (
                                  <RefreshCw size={16} className="animate-spin text-[var(--color-info)]" aria-hidden="true" />
                                )}
                              </div>

                              <div className="flex flex-col gap-[var(--space-2)]">
                                {visibleInvitations.length === 0 ? (
                                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] text-center shadow-[var(--shadow-xs)]">
                                    <Mail size={22} className="mx-auto text-[var(--text-disabled)]" aria-hidden="true" />
                                    <p className="mt-2 text-[length:var(--text-xs)] font-bold text-[var(--text-muted)]">
                                      No hay invitaciones activas en este team.
                                    </p>
                                  </div>
                                ) : (
                                  visibleInvitations.map((invitation) => {
                                    const invitedUser = usersById.get(invitation.invitedUserId);
                                    const canCancel = isCancelableInvitation(invitation.status);

                                    return (
                                      <div key={invitation.id} className="flex flex-col gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex min-w-0 items-center gap-[var(--space-3)]">
                                          <Avatar
                                            fallback={getInitials(getUserDisplayName(invitedUser))}
                                            size="sm"
                                            className="border-[var(--border-subtle)] bg-[var(--surface-subtle)]"
                                          />
                                          <div className="min-w-0">
                                            <p className="truncate text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
                                              {getUserDisplayName(invitedUser)}
                                            </p>
                                            <p className="truncate text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                                              {getUserDisplayEmail(invitedUser, invitation)}
                                            </p>
                                            <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                                              Expira: {formatDate(invitation.expiresAt)}
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-[var(--space-2)]">
                                          <Badge
                                            appearance="feedback"
                                            size="sm"
                                            variant={invitation.status.toUpperCase() === 'PENDING' ? 'warning' : 'neutral'}
                                          >
                                            {invitation.status}
                                          </Badge>
                                          <Badge
                                            appearance="feedback"
                                            size="sm"
                                            variant="role"
                                          >
                                            {invitation.role}
                                          </Badge>
                                          {canCancel && (
                                            <Button
                                              type="button"
                                              variant="danger"
                                              size="sm"
                                              disabled={cancelingInvitationId === invitation.id}
                                              onClick={() => void handleCancelInvitation(team.id, invitation)}
                                              className="min-h-11 normal-case tracking-normal"
                                            >
                                              Cancelar
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      )}
                    </div>
                  );
                })
              )}
            </div>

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
          </Card>
        </div>
      </DragDropContext>
    </div>
  );
}
