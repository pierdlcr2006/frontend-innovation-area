import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { AdminProjectSummary, ProjectTimelineEvent } from '@domain';

type TimelineState = {
  events: ProjectTimelineEvent[];
  isLoading: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No se pudo cargar la línea de tiempo.';
}

/**
 * Orquesta la carga de la línea de tiempo de un proyecto para el modal admin.
 * El componente solo renderiza `events` (ya tipados como dominio) y los estados.
 */
export function useProjectTimeline(project: AdminProjectSummary | null, open: boolean) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<TimelineState>({ events: [], isLoading: false, error: null });

  const loadTimeline = useCallback(
    async (signal?: AbortSignal) => {
      if (!project) return;
      setState((current) => ({ ...current, isLoading: true, error: null }));
      try {
        const events = await container.projects.listTimeline.execute(project.id, signal);
        if (signal?.aborted) return;
        setState({ events: events ?? [], isLoading: false, error: null });
      } catch (error) {
        if (signal?.aborted) return;
        setState({ events: [], isLoading: false, error: getErrorMessage(error) });
      }
    },
    [accessToken, project],
  );

  useEffect(() => {
    if (open && project) {
      const controller = new AbortController();
      void loadTimeline(controller.signal);
      return () => controller.abort();
    }
    setState({ events: [], isLoading: false, error: null });
    return undefined;
  }, [open, project, loadTimeline]);

  return {
    events: state.events,
    isLoading: state.isLoading,
    error: state.error,
  };
}
