import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorAlert } from '@domain';

// Alertas de seguimiento del docente (el backend ya las ordena por gravedad y días).
export function useMentorAlerts() {
  const [alerts, setAlerts] = useState<MentorAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    container.mentors.listAlerts.execute(controller.signal)
      .then((list) => { if (!controller.signal.aborted) setAlerts(list ?? []); })
      .catch((err) => { if (!controller.signal.aborted) setError(err instanceof ApiClientError && err.message ? err.message : 'No se pudieron cargar tus alertas.'); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, []);

  return { alerts, isLoading, error };
}
