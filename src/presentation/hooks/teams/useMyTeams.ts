import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { ApiClientError } from '@shared/errors';
import type { AdminTeamSummary, TeamGroupingCandidate, TeamMember } from '@domain';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Equipos del estudiante (GET /v1/teams?memberId=me), integrantes y sugerencias por afinidad (SCRUM-60).
export function useMyTeams(preferredTeamId: string | null = null) {
  const userId = useAuthStore((state) => state.session?.user.id ?? null);
  const [teams, setTeams] = useState<AdminTeamSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [suggestions, setSuggestions] = useState<TeamGroupingCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingTeam, setIsLoadingTeam] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();
    setIsLoading(true);
    container.teams.search.execute({ memberId: userId, size: 50 }, controller.signal)
      .then((page) => {
        if (controller.signal.aborted) return;
        setTeams(page.content);
        setSelectedId((curr) => {
          const candidate = preferredTeamId ?? curr;
          return page.content.find(({ id }) => id === candidate)?.id ?? page.content[0]?.id ?? null;
        });
      })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudieron cargar tus equipos.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [userId, preferredTeamId]);

  const isOwner = members.some((m) => (m.userId ?? m.user.id) === userId && m.role === 'OWNER' && m.active);

  const loadTeam = useCallback(async (teamId: string, signal?: AbortSignal) => {
    setIsLoadingTeam(true);
    setMembers([]);
    setSuggestions([]);
    try {
      const list = await container.teams.listMembers.execute(teamId, signal);
      if (signal?.aborted) return;
      setMembers(list);
      const owner = list.some((m) => (m.userId ?? m.user.id) === userId && m.role === 'OWNER' && m.active);
      if (owner) {
        const found = await container.teams.groupingSuggestions.execute(teamId, { limit: 8 }, signal);
        if (!signal?.aborted) setSuggestions(found);
      }
    } catch (err) {
      if (!signal?.aborted) setError(errorText(err, 'No se pudo cargar el equipo.'));
    } finally {
      if (!signal?.aborted) setIsLoadingTeam(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!selectedId) return undefined;
    const controller = new AbortController();
    void loadTeam(selectedId, controller.signal);
    return () => controller.abort();
  }, [selectedId, loadTeam]);

  const invite = useCallback(async (candidateIds: string[], email?: string) => {
    if (!selectedId || !isOwner || isInviting || (!email && candidateIds.length === 0)) return 0;
    setIsInviting(true);
    try {
      if (email) {
        const candidates = await container.teams.searchInvitationCandidates.execute(selectedId, { search: email, userType: 'STUDENT' });
        const match = candidates.content.find((candidate) => candidate.institutionalEmail.toLowerCase() === email.toLowerCase());
        if (!match) throw new Error('No encontramos un estudiante disponible con ese correo institucional.');
        candidateIds = [match.id];
      }
      const result = await container.teams.inviteBulk.execute(selectedId, {
        members: candidateIds.map((userId) => ({ userId, role: 'MEMBER' })),
        sendEmail: Boolean(email),
      });
      if (!result.created.length) {
        throw new Error(result.skipped.some(({ reason }) => reason === 'INVITATION_ALREADY_PENDING')
          ? 'Ya hay una invitación pendiente para ese estudiante.'
          : 'No se pudo crear ninguna invitación para los estudiantes seleccionados.');
      }
      const invitedIds = new Set(result.created.map(({ userId }) => userId));
      setSuggestions((curr) => curr.filter((candidate) => !invitedIds.has(candidate.userId)));
      return invitedIds.size;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'No se pudieron enviar las invitaciones.');
    } finally {
      setIsInviting(false);
    }
  }, [selectedId, isOwner, isInviting]);

  return {
    teams,
    selectedTeam: teams.find((t) => t.id === selectedId) ?? null,
    selectTeam: setSelectedId,
    members,
    suggestions,
    isOwner,
    isLoading,
    isLoadingTeam,
    isInviting,
    error,
    clearError: () => setError(null),
    invite,
  };
}
