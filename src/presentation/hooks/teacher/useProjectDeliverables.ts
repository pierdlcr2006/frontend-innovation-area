import { useCallback, useEffect, useMemo, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ProjectDeliverable } from '@domain';
import type { EvaluateDeliverablePayload } from '@application/dtos';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Entregables del proyecto y evaluación con rúbrica. Tras evaluar se recarga para reflejar estado y revisión.
export function useProjectDeliverables(projectId: string | null) {
  const [loaded, setLoaded] = useState<{ projectId: string; items: ProjectDeliverable[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!projectId) return undefined;
    const controller = new AbortController();
    container.deliverables.list.execute(projectId, controller.signal)
      .then((items) => { if (!controller.signal.aborted) { setError(null); setLoaded({ projectId, items: items ?? [] }); } })
      .catch((err) => { if (!controller.signal.aborted) { setLoaded({ projectId, items: [] }); setError(errorText(err, 'No se pudieron cargar los entregables.')); } });
    return () => controller.abort();
  }, [projectId]);

  const evaluate = useCallback(async (deliverableId: string, payload: EvaluateDeliverablePayload) => {
    if (!projectId) return;
    setBusy(true);
    try {
      await container.deliverables.evaluate.execute(projectId, deliverableId, payload);
      const items = await container.deliverables.list.execute(projectId);
      setLoaded({ projectId, items: items ?? [] });
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo registrar la evaluación.'));
    } finally {
      setBusy(false);
    }
  }, [projectId]);

  const deliverables = useMemo(() => (loaded && loaded.projectId === projectId ? loaded.items : []), [loaded, projectId]);
  const toEvaluate = useMemo(() => deliverables.filter((d) => d.status === 'SUBMITTED'), [deliverables]);
  return { deliverables, toEvaluate, isLoading: Boolean(projectId) && loaded?.projectId !== projectId, error, busy, evaluate };
}
