import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { useAuthStore } from '../../../store/useAuthStore';
import * as projectsApi from '../api/projectsApi';
import { toProjectDetail, toSchedulePhases } from '../api/projectAdapters';
import type { ProjectResponse } from '../types';
import type { ProjectData, SchedulePhase } from '../../../lib/mockData';

type ProjectState = {
  project: ProjectResponse | null;
  isLoading: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos cargar el proyecto.';
}

export function useParticipantProject(projectId?: string | null) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const currentUser = useAuthStore((state) => state.session?.user ?? null);
  const [state, setState] = useState<ProjectState>({
    project: null,
    isLoading: true,
    error: null,
  });

  const loadProject = useCallback(async (signal?: AbortSignal) => {
    if (!projectId) {
      setState({ project: null, isLoading: false, error: 'Proyecto no disponible.' });
      return;
    }

    if (!accessToken) {
      setState({ project: null, isLoading: false, error: 'Sesión no disponible.' });
      return;
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    try {
      const project = await projectsApi.getProjectById(accessToken, projectId, signal);
      if (signal?.aborted) return;
      setState({ project, isLoading: false, error: null });
    } catch (error) {
      if (signal?.aborted) return;
      setState({ project: null, isLoading: false, error: getErrorMessage(error) });
    }
  }, [accessToken, projectId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProject(controller.signal);
    return () => controller.abort();
  }, [loadProject]);

  const projectDetail = useMemo<ProjectData | null>(
    () => (state.project ? toProjectDetail(state.project, currentUser) : null),
    [state.project, currentUser],
  );

  const schedulePhases = useMemo<SchedulePhase[]>(
    () => (state.project ? toSchedulePhases(state.project) : []),
    [state.project],
  );

  return {
    project: projectDetail,
    schedulePhases,
    isLoading: state.isLoading,
    error: state.error,
    reload: () => loadProject(),
  };
}
