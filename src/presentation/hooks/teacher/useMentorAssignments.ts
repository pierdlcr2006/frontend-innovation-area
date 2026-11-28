import { useEffect, useRef, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorAssignment } from '@domain';
import type { MentorAssignmentPageQuery } from '@application/dtos';
import type { PageResponse } from '@shared/pagination';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

const defaultPage = { page: 0, size: 10 };

export function useMentorAssignments({ q, status, assignmentId, page, size }: MentorAssignmentPageQuery = defaultPage) {
  const [response, setResponse] = useState<{
    key: string;
    result?: PageResponse<MentorAssignment>;
    error?: string;
  }>();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const responseInProgress = useRef(false);
  const key = JSON.stringify([q, status, assignmentId, page, size, revision]);
  const current = response?.key === key ? response : undefined;

  useEffect(() => {
    const controller = new AbortController();
    container.mentors.listAssignmentsPage.execute({ q, status, assignmentId, page, size }, controller.signal)
      .then((result) => { if (!controller.signal.aborted) setResponse({ key, result }); })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setResponse({ key, error: errorText(err, 'No se pudieron cargar tus asignaciones.') });
        }
      });
    return () => controller.abort();
  }, [q, status, assignmentId, page, size, key]);

  const respond = async (projectId: string, accept: boolean): Promise<string> => {
    if (responseInProgress.current) throw new Error('Hay una respuesta en curso.');
    responseInProgress.current = true;
    setBusyId(projectId);
    try {
      const updated = await container.mentors.respondAssignment.execute(projectId, accept);
      setRevision((current) => current + 1);
      return accept ? `Aceptaste la asesoría de ${updated.projectName}.` : `Rechazaste la asesoría de ${updated.projectName}.`;
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo responder la asignación.'));
    } finally {
      responseInProgress.current = false;
      setBusyId(null);
    }
  };

  return { result: current?.result, isLoading: !current, error: current?.error ?? null, busyId, respond };
}
