import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary } from '@domain';

// Proyectos que el docente refirió (GET /applications/me/referrals).
export function useMyReferrals(revision = 0) {
  const [referrals, setReferrals] = useState<ApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      const items: ApplicationSummary[] = [];
      for (let index = 0; !controller.signal.aborted; index += 1) {
        const page = await container.applications.listReferrals.execute({ page: index, size: 50 }, controller.signal);
        items.push(...page.content);
        if (page.last || !page.content.length) break;
      }
      return items;
    };
    void load()
      .then((items) => { if (!controller.signal.aborted) { setReferrals(items); setError(null); } })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof ApiClientError && err.message ? err.message : 'No se pudieron cargar tus referidos.');
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [revision]);

  return { referrals, isLoading, error };
}
