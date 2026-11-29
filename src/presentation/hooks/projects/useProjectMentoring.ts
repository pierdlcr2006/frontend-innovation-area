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

  // Sin hito = feedback general del proyecto; con hito admite adjuntos (hasta 5 archivos).
  const addFeedback = useCallback(async (content: string, options?: { stageId?: string; files?: File[] }) => {
    if (!projectId) return;
    setBusy('feedback');
    try {
      const created = options?.stageId
        ? await container.projects.addStageFeedback.execute(projectId, options.stageId, { content, files: options.files })
        : await container.projects.addMentorFeedback.execute(projectId, content);
      setData((curr) => (curr ? { ...curr, feedback: [...curr.feedback, created] } : curr));
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo registrar el feedback.'));
    } finally {
      setBusy(null);
    }
  }, [projectId]);

  const editFeedback = useCallback(async (feedbackId: string, content: string) => {
    if (!projectId) return;
    setBusy(feedbackId);
    try {
      const updated = await container.projects.editMentorFeedback.execute(projectId, feedbackId, content);
      setData((curr) => (curr ? { ...curr, feedback: curr.feedback.map((f) => (f.id === feedbackId ? { ...f, ...updated } : f)) } : curr));
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo editar el feedback.'));
    } finally {
      setBusy(null);
    }
  }, [projectId]);

  const deleteFeedback = useCallback(async (feedbackId: string) => {
    if (!projectId) return;
    setBusy(feedbackId);
    try {
      await container.projects.deleteMentorFeedback.execute(projectId, feedbackId);
      setData((curr) => (curr ? { ...curr, feedback: curr.feedback.filter((f) => f.id !== feedbackId) } : curr));
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo eliminar el feedback.'));
    } finally {
      setBusy(null);
    }
  }, [projectId]);

  const current = data && data.projectId === projectId ? data : null;
  const isMentor = Boolean(current?.mentors.some((m) => m.userId === userId && m.active));
  return { data: current, isLoading: Boolean(projectId) && !current && !error, error, busy, isMentor, userId, completeStage, addFeedback, editFeedback, deleteFeedback };
}
