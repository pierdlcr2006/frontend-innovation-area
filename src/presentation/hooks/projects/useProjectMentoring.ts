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
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (id: string) => {
    try {
      setData(await container.projects.mentoring.execute(id));
    } catch (err) {
      setError(errorText(err, 'No se pudo cargar el seguimiento.'));
    }
  }, []);

  useEffect(() => {
    if (!projectId) return undefined;
    const controller = new AbortController();
    container.projects.mentoring.execute(projectId, controller.signal)
      .then((result) => { if (!controller.signal.aborted) { setError(null); setData(result); } })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudo cargar el seguimiento.')); });
    return () => controller.abort();
  }, [projectId]);

  const completeStage = useCallback(async (stageId: string) => {
    if (!projectId) return;
    setBusy(stageId);
    try {
      await container.projects.completeStage.execute(projectId, stageId);
      await refresh(projectId);
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo completar el hito.'));
    } finally {
      setBusy(null);
    }
  }, [projectId, refresh]);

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

  const current = data && data.projectId === projectId ? data : null;
  const isMentor = Boolean(current?.mentors.some((m) => m.userId === userId && m.active));
  return { data: current, isLoading: Boolean(projectId) && !current && !error, error, busy, isMentor, completeStage, addFeedback };
}
