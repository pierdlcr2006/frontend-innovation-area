import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { ApiClientError } from '@shared/errors';
import type { ProjectMentoring } from '@domain';

function errorText(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError && error.status === 403) return 'No tienes acceso al seguimiento de este proyecto.';
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Seguimiento de mentoría (S-13): mentores, hitos y feedback; completar hito y dejar feedback.
export function useProjectMentoring(projectId: string | null) {
  const userId = useAuthStore((state) => state.session?.user.id ?? null);
  const [data, setData] = useState<ProjectMentoring | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (id: string, signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.projects.mentoring.execute(id, signal);
      if (!signal?.aborted) setData(result);
    } catch (err) {
      if (!signal?.aborted) setError(errorText(err, 'No se pudo cargar el seguimiento.'));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setData(null);
    if (!projectId) return undefined;
    const controller = new AbortController();
    void load(projectId, controller.signal);
    return () => controller.abort();
  }, [projectId, load]);

  const completeStage = useCallback(async (stageId: string) => {
    if (!projectId) return;
    setBusy(stageId);
    try {
      await container.projects.completeStage.execute(projectId, stageId);
      await load(projectId);
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo completar el hito.'));
    } finally {
      setBusy(null);
    }
  }, [projectId, load]);

  const addFeedback = useCallback(async (content: string) => {
    if (!projectId) return;
    setBusy('feedback');
    try {
      const created = await container.projects.addMentorFeedback.execute(projectId, content);
      setData((curr) => (curr ? { ...curr, feedback: [...curr.feedback, created] } : curr));
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo registrar el feedback.'));
    } finally {
      setBusy(null);
    }
  }, [projectId]);

  const isMentor = Boolean(data?.mentors.some((m) => m.userId === userId && m.active));
  return { data, isLoading, error, busy, isMentor, completeStage, addFeedback };
}
