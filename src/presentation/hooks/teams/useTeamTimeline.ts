import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { TeamActivity, TeamMember } from '@domain';

const PAGE_SIZE = 10;

// Línea de tiempo del equipo (SCRUM-62) con filtro por tipo y por integrante (historial individual).
export function useTeamTimeline(teamId: string | null) {
  const [type, setTypeState] = useState('');
  const [memberId, setMemberState] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<TeamActivity[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTypeState('');
    setMemberState('');
    setPage(0);
    if (!teamId) return undefined;
    const controller = new AbortController();
    container.teams.listMembers.execute(teamId, controller.signal)
      .then((list) => { if (!controller.signal.aborted) setMembers(list); })
      .catch(() => { if (!controller.signal.aborted) setMembers([]); });
    return () => controller.abort();
  }, [teamId]);

  useEffect(() => {
    if (!teamId) return undefined;
    const controller = new AbortController();
    const params = { page, size: PAGE_SIZE, ...(type ? { type } : {}) };
    setIsLoading(true);
    setError(null);
    const request = memberId
      ? container.teams.memberHistory.execute(teamId, memberId, params, controller.signal)
      : container.teams.timeline.execute(teamId, params, controller.signal);
    request
      .then((result) => {
        if (controller.signal.aborted) return;
        setItems(result.content ?? []);
        setTotalPages(result.totalPages);
        setTotalElements(result.totalElements);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setItems([]);
        setError(err instanceof ApiClientError && err.message ? err.message : 'No se pudo cargar la línea de tiempo.');
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [teamId, memberId, type, page]);

  return {
    type,
    setType: (next: string) => { setTypeState(next); setPage(0); },
    memberId,
    setMemberId: (next: string) => { setMemberState(next); setPage(0); },
    page,
    setPage,
    totalPages,
    totalElements,
    items,
    members,
    isLoading,
    error,
  };
}
