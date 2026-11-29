import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary, ApplicationDetail } from '@domain';
import type { CreateApplicationPayload, UploadApplicationDocumentInput, UpdateApplicationInput } from '@application/dtos';

const PAGE_SIZE = 9;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Hook del módulo Postulaciones del participante: historial paginado y ordenado
 * desde la más reciente (GET /v1/applications/me/history), con filtro de estado
 * resuelto por el backend, y las mutaciones (retirar / editar / subir documento).
 */
export function useMyApplications() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [status, setStatusState] = useState<string>('all');
  const [page, setPageState] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.applications.getMyHistory.execute(
        { page, size: PAGE_SIZE, ...(status !== 'all' ? { status } : {}) },
        signal,
      );
      if (signal?.aborted) return;
      setApplications(result.content ?? []);
      setTotalPages(result.totalPages);
      setTotalElements(result.totalElements);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // Cambiar de estado reinicia a la primera página del nuevo filtro.
  const setStatus = useCallback((next: string) => {
    setStatusState(next);
    setPageState(0);
  }, []);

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

  const resubmit = useCallback((applicationId: string) =>
    withMutation(() => container.applications.resubmit.execute(applicationId)), [withMutation]);

  const createTeam = useCallback((applicationId: string) =>
    withMutation(() => container.applications.createTeam.execute(applicationId)), [withMutation]);

  // Detalle propio completo (integrantes, documentos, revisiones): GET /v1/applications/me/{id}.
  const getDetail = useCallback((applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> =>
    container.applications.getMyById.execute(applicationId, signal), []);

  return {
    applications,
    isLoading,
    isMutating,
    error,
    reload: () => load(),
    status,
    setStatus,
    page,
    setPage: setPageState,
    pageSize: PAGE_SIZE,
    totalPages,
    totalElements,
    create,
    withdraw,
    submit,
    uploadDocument,
    update,
    resubmit,
    createTeam,
    getDetail,
  };
}
