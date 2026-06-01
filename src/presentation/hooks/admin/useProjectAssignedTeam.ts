import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { AdminProjectSummary, AdminTeamSummary } from '@domain';

type AssignedTeamState = {
  assignedTeam: AdminTeamSummary | null;
  isLoading: boolean;
  isUnlinking: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

/**
 * Orquesta la carga y desasignación del equipo vinculado a un proyecto.
 * El modal solo consume el estado y dispara `unlink`.
 */
export function useProjectAssignedTeam(project: AdminProjectSummary | null, open: boolean) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<AssignedTeamState>({
    assignedTeam: null,
    isLoading: false,
    isUnlinking: false,
    error: null,
  });

  const loadTeamData = useCallback(async () => {
    if (!accessToken || !project) return;
    setState((current) => ({ ...current, isLoading: true, error: null, assignedTeam: null }));
    try {
      const response = await container.teams.search.execute({ projectId: project.id, size: 1 });
      setState((current) => ({ ...current, assignedTeam: response.content?.[0] ?? null, isLoading: false }));
    } catch (error) {
      setState((current) => ({
        ...current,
        isLoading: false,
        error: getErrorMessage(error, 'No se pudo cargar la información del equipo.'),
      }));
    }
  }, [accessToken, project]);

  useEffect(() => {
    if (open && project) {
      void loadTeamData();
    }
  }, [open, project, loadTeamData]);

  const reset = useCallback(() => {
    setState((current) => ({ ...current, assignedTeam: null, error: null }));
  }, []);

  const unlink = useCallback(async () => {
    if (!accessToken || !project || !state.assignedTeam) return false;
    setState((current) => ({ ...current, isUnlinking: true, error: null }));
    try {
      await container.teams.unlinkProject.execute(state.assignedTeam.id, project.id);
      setState((current) => ({ ...current, assignedTeam: null, isUnlinking: false }));
      return true;
    } catch (error) {
      setState((current) => ({
        ...current,
        isUnlinking: false,
        error: getErrorMessage(error, 'No se pudo desasignar el equipo.'),
      }));
      return false;
    }
  }, [accessToken, project, state.assignedTeam]);

  return {
    assignedTeam: state.assignedTeam,
    isLoading: state.isLoading,
    isUnlinking: state.isUnlinking,
    error: state.error,
    unlink,
    reset,
  };
}
