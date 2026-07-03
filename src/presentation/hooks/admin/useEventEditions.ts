import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { container } from '@infrastructure/di/container';
import type { EventEditionListItem, InnovationEvent } from '@domain';
import type { CreateEventEditionPayload, UpdateEventEditionPayload } from '@application/dtos';

type State = {
  editions: EventEditionListItem[];
  events: InnovationEvent[];
  isLoading: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

/**
 * Hook del submódulo de ediciones: lista TODAS las ediciones (GET
 * /v1/event-editions, con su evento embebido) para las cards, carga los eventos
 * para el dropdown de creación, y crea / cambia el estado vía el container.
 */
export function useEventEditions() {
  const [state, setState] = useState<State>({ editions: [], events: [], isLoading: true, error: null });
  const [isMutating, setIsMutating] = useState(false);

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const [page, events] = await Promise.all([
        container.events.searchEditions.execute(
          { activeOnly: false, includePast: true, size: 200, sort: 'startDate,desc' },
          signal,
        ),
        container.events.list.execute(signal),
      ]);
      if (signal?.aborted) return;
      setState({ editions: page.content ?? [], events: events ?? [], isLoading: false, error: null });
    } catch (error) {
      if (signal?.aborted) return;
      setState({ editions: [], events: [], isLoading: false, error: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const createEdition = useCallback(async (eventId: string, payload: CreateEventEditionPayload) => {
    setIsMutating(true);
    try {
      const edition = await container.events.createEdition.execute(eventId, payload);
      await loadAll();
      return edition;
    } finally {
      setIsMutating(false);
    }
  }, [loadAll]);

  const updateEdition = useCallback(async (eventId: string, editionId: string, payload: UpdateEventEditionPayload) => {
    setIsMutating(true);
    try {
      const edition = await container.events.updateEdition.execute(eventId, editionId, payload);
      await loadAll();
      return edition;
    } finally {
      setIsMutating(false);
    }
  }, [loadAll]);

  const changeStatus = useCallback(async (eventId: string, editionId: string, status: string) => {
    setIsMutating(true);
    try {
      const updated = await container.events.changeEditionStatus.execute(eventId, editionId, status);
      await loadAll();
      return updated;
    } finally {
      setIsMutating(false);
    }
  }, [loadAll]);

  const activeEvents = useMemo(() => state.events.filter((event) => event.active), [state.events]);

  return {
    editions: state.editions,
    events: activeEvents,
    isLoading: state.isLoading,
    error: state.error,
    isMutating,
    reload: () => loadAll(),
    createEdition,
    updateEdition,
    changeStatus,
  };
}
