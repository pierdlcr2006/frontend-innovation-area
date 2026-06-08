import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary } from '@domain';
import type { CreateApplicationPayload, UploadApplicationDocumentInput, UpdateApplicationInput } from '@application/dtos';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Hook del módulo Postulaciones del participante: lista las postulaciones propias
 * (GET /v1/applications/me) y orquesta crear / retirar / enviar / subir documento
 * a través del container.
 */
export function useMyApplications() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.applications.listMine.execute(signal);
      if (signal?.aborted) return;
      setApplications(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const withMutation = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    setIsMutating(true);
    try {
      const result = await action();
      await load();
      return result;
    } finally {
      setIsMutating(false);
    }
  }, [load]);

  const create = useCallback((payload: CreateApplicationPayload) =>
    withMutation(() => container.applications.create.execute(payload)), [withMutation]);

  const withdraw = useCallback((applicationId: string) =>
    withMutation(() => container.applications.withdraw.execute(applicationId)), [withMutation]);

  const submit = useCallback((applicationId: string) =>
    withMutation(() => container.applications.submit.execute(applicationId)), [withMutation]);

  const uploadDocument = useCallback((applicationId: string, input: UploadApplicationDocumentInput) =>
    withMutation(() => container.applications.uploadDocument.execute(applicationId, input)), [withMutation]);

  const update = useCallback((applicationId: string, input: UpdateApplicationInput) =>
    withMutation(() => container.applications.update.execute(applicationId, input)), [withMutation]);

  const getDetail = useCallback((applicationId: string, signal?: AbortSignal) =>
    container.applications.getById.execute(applicationId, signal), []);

  return {
    applications,
    isLoading,
    isMutating,
    error,
    reload: () => load(),
    create,
    withdraw,
    submit,
    uploadDocument,
    update,
    getDetail,
  };
}
