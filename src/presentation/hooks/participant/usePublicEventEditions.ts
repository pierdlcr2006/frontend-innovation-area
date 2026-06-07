import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { EventEditionListItem, PageResponse } from '@domain';
import type { PublicEventEditionSearchParams } from '@application/dtos';

const initialPage: PageResponse<EventEditionListItem> = {
  content: [],
  page: 0,
  size: 12,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Hook del módulo Convocatorias (participante): lista las ediciones de evento
 * públicas (GET /v1/event-editions/public) con filtros y paginación.
 */
export function usePublicEventEditions(filters: PublicEventEditionSearchParams) {
  const [page, setPage] = useState<PageResponse<EventEditionListItem>>(initialPage);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.events.searchPublicEditions.execute(filters, signal);
      if (signal?.aborted) return;
      setPage(result);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { page, isLoading, error, reload: () => load() };
}
