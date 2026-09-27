import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationRequirements } from '@domain';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Reglas y elegibilidad para postular a una edición (GET .../applications/requirements):
 * equipo máximo, formatos de documento admitidos y motivos de bloqueo, si los hay.
 * Se consulta al entrar al detalle de la convocatoria, antes de abrir el formulario.
 */
export function useApplicationRequirements(editionId: string | undefined, originType: string | undefined) {
  const [requirements, setRequirements] = useState<ApplicationRequirements | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!editionId || !originType) { setIsLoading(false); return; }
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.applications.getRequirements.execute(editionId, { originType }, signal);
      if (signal?.aborted) return;
      setRequirements(result);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
      setRequirements(null);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [editionId, originType]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { requirements, isLoading, error };
}
