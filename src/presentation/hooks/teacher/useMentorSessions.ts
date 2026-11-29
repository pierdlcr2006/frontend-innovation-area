import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorSession } from '@domain';
import type { MentorSessionRangeParams, ScheduleMentorSessionPayload, UpdateMentorSessionPayload } from '@application/dtos';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

const byStart = (a: MentorSession, b: MentorSession) => a.startsAt.localeCompare(b.startsAt);

// Sesiones de asesoría del docente: agendar, cerrar con acta y adjuntar el acta.
export function useMentorSessions(range: MentorSessionRangeParams, enabled = true) {
  const { from, to } = range;
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    container.mentors.listMySessions.execute({ from, to }, controller.signal)
      .then((list) => { if (!controller.signal.aborted) { setError(null); setSessions([...(list ?? [])].sort(byStart)); } })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudieron cargar tus sesiones.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [from, to, enabled]);

  const run = useCallback(async <T,>(action: () => Promise<T>, fallback: string): Promise<T> => {
    setIsSaving(true);
    try {
      return await action();
    } catch (err) {
      throw new Error(errorText(err, fallback));
    } finally {
      setIsSaving(false);
    }
  }, []);

  const replace = (updated: MentorSession) =>
    setSessions((curr) => curr.map((s) => (s.id === updated.id ? updated : s)).sort(byStart));

  const schedule = useCallback(async (projectId: string, payload: ScheduleMentorSessionPayload) => {
    const created = await run(() => container.mentors.scheduleSession.execute(projectId, payload), 'No se pudo agendar la sesión.');
    setSessions((curr) => [...curr, created].sort(byStart));
    return created;
  }, [run]);

  const update = useCallback(async (projectId: string, sessionId: string, payload: UpdateMentorSessionPayload) => {
    const updated = await run(() => container.mentors.updateSession.execute(projectId, sessionId, payload), 'No se pudo actualizar la sesión.');
    replace(updated);
    return updated;
  }, [run]);

  const uploadMinutes = useCallback(async (projectId: string, sessionId: string, file: File) => {
    const updated = await run(() => container.mentors.uploadMinutes.execute(projectId, sessionId, file), 'No se pudo subir el acta.');
    replace(updated);
    return updated;
  }, [run]);

  return { sessions, isLoading, error, isSaving, schedule, update, uploadMinutes, clearError: () => setError(null) };
}
