import { useCallback, useEffect, useMemo, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorAssignment } from '@domain';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Asignaciones de mentoría del docente: las pendientes se aceptan o rechazan.
export function useMentorAssignments() {
  const [assignments, setAssignments] = useState<MentorAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    container.mentors.listAssignments.execute(controller.signal)
      .then((list) => { if (!controller.signal.aborted) setAssignments(list ?? []); })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudieron cargar tus asignaciones.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, []);

  const respond = useCallback(async (projectId: string, accept: boolean): Promise<string> => {
    setBusyId(projectId);
    try {
      const updated = await container.mentors.respondAssignment.execute(projectId, accept);
      setAssignments((curr) => curr.map((a) => (a.projectId === projectId && a.id === updated.id ? updated : a)));
      return accept ? `Aceptaste la asesoría de ${updated.projectName}.` : `Rechazaste la asesoría de ${updated.projectName}.`;
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo responder la asignación.'));
    } finally {
      setBusyId(null);
    }
  }, []);

  const pending = useMemo(() => assignments.filter((a) => String(a.status).toUpperCase() === 'PENDING'), [assignments]);
  return { assignments, pending, isLoading, error, busyId, respond, clearError: () => setError(null) };
}
