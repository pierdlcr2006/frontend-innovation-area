import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { useAuthStore } from '../../../store/useAuthStore';
import * as projectsApi from '../api/projectsApi';
import { toProjectCard } from '../api/projectAdapters';
import type { PageResponse, ParticipantProjectCard, ProjectSearchParams, ProjectSummaryResponse } from '../types';

type UseParticipantProjectsOptions = {
  search?: string;
  status?: string;
  page?: number;
  size?: number;
  sort?: string;
};

type ProjectsState = {
  page: PageResponse<ProjectSummaryResponse>;
  isLoading: boolean;
  error: string | null;
};

function createEmptyPage(size: number): PageResponse<ProjectSummaryResponse> {
  return {
    content: [],
    page: 0,
    size,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos cargar los proyectos.';
}

export function useParticipantProjects(options: UseParticipantProjectsOptions = {}) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const currentUserId = useAuthStore((state) => state.session?.user.id ?? null);
  const size = options.size ?? 20;
  const [state, setState] = useState<ProjectsState>({
    page: createEmptyPage(size),
    isLoading: true,
    error: null,
  });

  const query = useMemo<ProjectSearchParams>(() => ({
    search: options.search,
    status: options.status,
    page: options.page ?? 0,
    size,
    sort: options.sort ?? 'updatedAt,desc',
  }), [options.page, options.search, options.sort, options.status, size]);

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    if (!accessToken || !currentUserId) {
      setState({ page: createEmptyPage(size), isLoading: false, error: 'Sesión no disponible.' });
      return;
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    try {
      const memberPage = await projectsApi.searchProjects(accessToken, { ...query, memberId: currentUserId }, signal);

      if (signal?.aborted) return;

      if (memberPage.content.length > 0) {
        setState({ page: memberPage, isLoading: false, error: null });
        return;
      }

      const ownerPage = await projectsApi.searchProjects(accessToken, { ...query, ownerId: currentUserId }, signal);

      if (signal?.aborted) return;

      setState({ page: ownerPage, isLoading: false, error: null });
    } catch (error) {
      if (signal?.aborted) return;
      setState({ page: createEmptyPage(size), isLoading: false, error: getErrorMessage(error) });
    }
  }, [accessToken, currentUserId, query, size]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProjects(controller.signal);
    return () => controller.abort();
  }, [loadProjects]);

  const projects = useMemo<ParticipantProjectCard[]>(
    () => state.page.content.map(toProjectCard),
    [state.page.content],
  );

  return {
    page: state.page,
    projects,
    isLoading: state.isLoading,
    error: state.error,
    reload: () => loadProjects(),
  };
}
