import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { useAuthStore } from '../../../store/useAuthStore';
import * as projectsApi from '../api/projectsApi';
import * as teamsApi from '../api/teamsApi';
import type {
  AdminProjectSummary,
  AdminTeamDetail,
  AdminTeamSearchParams,
  AdminTeamSummary,
  CreateTeamPayload,
  PageResponse,
  UpdateTeamPayload,
} from '../types';

type TeamsState = {
  page: PageResponse<AdminTeamSummary>;
  selectedTeam: AdminTeamDetail | null;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
};

const emptyPage: PageResponse<AdminTeamSummary> = {
  content: [],
  page: 0,
  size: 5,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

function createProjectFallback(projectId: string): AdminProjectSummary {
  return {
    id: projectId,
    name: 'Proyecto asignado',
    innovationLineId: null,
    status: 'ACTIVE',
    startDate: null,
    endDate: null,
    createdAt: '',
    updatedAt: '',
  };
}

export function useAdminTeams(filters: AdminTeamSearchParams) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const deferredSearch = useDeferredValue(filters.search ?? '');
  const query = useMemo<AdminTeamSearchParams>(() => ({
    ...filters,
    search: deferredSearch,
    size: filters.size ?? 5,
    sort: filters.sort ?? 'updatedAt,desc',
  }), [deferredSearch, filters]);

  const [state, setState] = useState<TeamsState>({
    page: emptyPage,
    selectedTeam: null,
    isLoading: true,
    isMutating: false,
    error: null,
  });

  const loadTeams = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, page: emptyPage, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return teamsApi.searchTeams(accessToken, query, signal)
      .then(async (page) => {
        const content = await Promise.all(page.content.map(async (team) => {
          try {
            const links = await teamsApi.listTeamProjects(accessToken, team.id, signal);
            const activeProjectIds = links
              .filter((link) => link.active && !link.unlinkedAt)
              .map((link) => link.projectId);

            if (activeProjectIds.length === 0) {
              return { ...team, projectId: null, project: null, projects: [] };
            }

            const projectSummaries = await Promise.all(activeProjectIds.map(async (projectId) => {
              try {
                return await projectsApi.getProjectById(accessToken, projectId, signal);
              } catch {
                return createProjectFallback(projectId);
              }
            }));

            return {
              ...team,
              projectId: projectSummaries[0]?.id ?? null,
              project: projectSummaries[0] ?? null,
              projects: projectSummaries,
            };
          } catch {
            return team;
          }
        }));

        if (signal?.aborted) return;
        setState((current) => ({ ...current, page: { ...page, content }, isLoading: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, page: emptyPage, isLoading: false, error: getErrorMessage(error) }));
      });
  }, [accessToken, query]);

  useEffect(() => {
    const controller = new AbortController();
    void loadTeams(controller.signal);
    return () => controller.abort();
  }, [loadTeams]);

  const runMutation = useCallback(async (task: () => Promise<AdminTeamDetail | void>) => {
    if (!accessToken) throw new Error('Sesión no disponible.');

    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const team = await task();
      setState((current) => ({ ...current, selectedTeam: team ?? current.selectedTeam, isMutating: false }));
      await loadTeams();
      return team;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, loadTeams]);

  const selectTeam = useCallback(async (teamId: string) => {
    if (!accessToken) return null;

    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const team = await teamsApi.getTeamById(accessToken, teamId);
      setState((current) => ({ ...current, selectedTeam: team, isMutating: false }));
      return team;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      return null;
    }
  }, [accessToken]);

  return {
    page: state.page,
    selectedTeam: state.selectedTeam,
    isLoading: state.isLoading,
    isMutating: state.isMutating,
    error: state.error,
    reload: () => loadTeams(),
    selectTeam,
    clearSelectedTeam: () => setState((current) => ({ ...current, selectedTeam: null })),
    clearError: () => setState((current) => ({ ...current, error: null })),
    createTeam: (payload: CreateTeamPayload) => runMutation(() => teamsApi.createTeam(accessToken!, payload)),
    updateTeam: (teamId: string, payload: UpdateTeamPayload) => runMutation(() => teamsApi.updateTeam(accessToken!, teamId, payload)),
    deleteTeam: (teamId: string) => runMutation(() => teamsApi.deleteTeam(accessToken!, teamId)),
    linkProject: (teamId: string, projectId: string) => runMutation(() => teamsApi.linkTeamProject(accessToken!, teamId, projectId)),
    unlinkProject: (teamId: string, projectId: string) => runMutation(() => teamsApi.unlinkTeamProject(accessToken!, teamId, projectId)),
  };
}
