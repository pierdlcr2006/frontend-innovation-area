import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { useAuthStore } from '../../../store/useAuthStore';
import { getProjectTeamCandidates } from '../api/projectsApi';
import { linkTeamProject } from '../api/teamsApi';
import type { AdminProjectSummary, AdminTeamSearchParams, AdminTeamSummary, PageResponse } from '../types';

type Feedback = { type: 'success' | 'error'; message: string } | null;

const defaultFilters: AdminTeamSearchParams = { page: 0, size: 10, sort: 'name,asc' };

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

/**
 * Orquesta los equipos candidatos a vincular a un proyecto y la acción de asignar.
 * El modal solo renderiza el estado y dispara `assignTeam` / filtros.
 */
export function useProjectTeamCandidates(project: AdminProjectSummary | null, open: boolean) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [filters, setFilters] = useState<AdminTeamSearchParams>(defaultFilters);
  const [teamsPage, setTeamsPage] = useState<PageResponse<AdminTeamSummary> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mutatingTeamId, setMutatingTeamId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const loadTeams = useCallback(
    async (signal?: AbortSignal) => {
      if (!project) return;
      setIsLoading(true);
      try {
        const response = await getProjectTeamCandidates(
          accessToken,
          project.id,
          { search: filters.search, page: filters.page, size: filters.size, sort: filters.sort },
          signal,
        );
        setTeamsPage(response);
      } catch (error) {
        if (signal?.aborted) return;
        setFeedback({ type: 'error', message: getErrorMessage(error, 'No se pudieron cargar los equipos candidatos.') });
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [accessToken, filters, project],
  );

  useEffect(() => {
    if (!open || !project) return undefined;
    const controller = new AbortController();
    void loadTeams(controller.signal);
    return () => controller.abort();
  }, [open, loadTeams, project]);

  const reset = useCallback(() => {
    setTeamsPage(null);
    setFilters(defaultFilters);
    setFeedback(null);
  }, []);

  const assignTeam = useCallback(
    async (team: AdminTeamSummary) => {
      if (!project) return;
      setMutatingTeamId(team.id);
      try {
        await linkTeamProject(accessToken!, team.id, project.id);
        setFeedback({ type: 'success', message: `Proyecto asignado correctamente al equipo "${team.name}".` });
        void loadTeams();
      } catch (error) {
        setFeedback({ type: 'error', message: getErrorMessage(error, 'No se pudo asignar el equipo.') });
      } finally {
        setMutatingTeamId(null);
      }
    },
    [accessToken, project, loadTeams],
  );

  const setSearch = useCallback((search: string) => {
    setFilters((current) => ({ ...current, search, page: 0 }));
  }, []);

  const goToPreviousPage = useCallback(() => {
    setFilters((current) => ({ ...current, page: Math.max((current.page ?? 0) - 1, 0) }));
  }, []);

  const goToNextPage = useCallback(() => {
    setFilters((current) => ({ ...current, page: (current.page ?? 0) + 1 }));
  }, []);

  return {
    teams: teamsPage?.content ?? [],
    teamsPage,
    filters,
    isLoading,
    mutatingTeamId,
    feedback,
    dismissFeedback: () => setFeedback(null),
    setSearch,
    goToPreviousPage,
    goToNextPage,
    assignTeam,
    reset,
  };
}
