import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary } from '@domain';

// Proyectos que el docente refirió (GET /applications/me/referrals).
export function useMyReferrals() {
  const [referrals, setReferrals] = useState<ApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    container.applications.listReferrals.execute({ size: 50 }, controller.signal)
      .then((page) => { if (!controller.signal.aborted) setReferrals(page.content ?? []); })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof ApiClientError && err.message ? err.message : 'No se pudieron cargar tus referidos.');
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, []);

  return { referrals, isLoading, error };
}
