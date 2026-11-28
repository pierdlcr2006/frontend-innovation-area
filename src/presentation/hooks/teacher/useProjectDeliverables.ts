import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ProjectDeliverable } from '@domain';
import type { DeliverablePageQuery, EvaluateDeliverablePayload } from '@application/dtos';
import type { PageResponse } from '@shared/pagination';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Entregables del proyecto y evaluación con rúbrica. Tras evaluar se recarga para reflejar estado y revisión.
export function useProjectDeliverables(projectId: string | null, { q, status, page, size, containing }: DeliverablePageQuery = {}) {
  const [revision, setRevision] = useState(0);
  const requestKey = JSON.stringify([projectId, q, status, page, size, containing, revision]);
  const [loaded, setLoaded] = useState<{ key: string; result: PageResponse<ProjectDeliverable> | null; error: string | null } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!projectId) return undefined;
    const controller = new AbortController();
    container.deliverables.list.execute(projectId, controller.signal, { q, status, page, size, containing })
      .then((result) => { if (!controller.signal.aborted) setLoaded({ key: requestKey, result, error: null }); })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setLoaded({ key: requestKey, result: null, error: errorText(err, 'No se pudieron cargar los entregables.') });
        }
      });
    return () => controller.abort();
  }, [projectId, q, status, page, size, containing, requestKey]);

  const evaluate = useCallback(async (deliverableId: string, payload: EvaluateDeliverablePayload) => {
    if (!projectId) return;
    setBusy(true);
    try {
      await container.deliverables.evaluate.execute(projectId, deliverableId, payload);
      setRevision((current) => current + 1);
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo registrar la evaluación.'));
    } finally {
      setBusy(false);
    }
  }, [projectId]);

  const current = loaded?.key === requestKey ? loaded : null;
  return {
    deliverables: current?.result?.content ?? [],
    pagination: current?.result ?? null,
    isLoading: Boolean(projectId) && !current,
    error: current?.error ?? null,
    busy,
    evaluate,
  };
}
