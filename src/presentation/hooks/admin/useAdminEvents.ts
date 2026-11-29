import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { container } from '@infrastructure/di/container';
import type { InnovationEvent } from '@domain';
import type { CreateEventPayload, UpdateEventPayload } from '@application/dtos';

type EventsState = {
  events: InnovationEvent[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

/**
 * Hook de presentación del módulo de eventos: lista (GET /v1/events) y crea
 * (POST /v1/events) vía los casos de uso del container. La página gestiona su
 * propio estado de UI (búsqueda/filtros).
 */
export function useAdminEvents() {
  const [state, setState] = useState<EventsState>({
    events: [],
    isLoading: true,
    isMutating: false,
    error: null,
  });

  const activeEvents = useMemo(() => state.events.filter((event) => event.active), [state.events]);

  const loadEvents = useCallback((signal?: AbortSignal) => {
    setState((current) => ({ ...current, isLoading: true, error: null }));

    return container.events.list.execute(signal)
      .then((events) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, events: events ?? [], isLoading: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, events: [], isLoading: false, error: getErrorMessage(error) }));
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadEvents(controller.signal);
    return () => controller.abort();
  }, [loadEvents]);

  const createEvent = useCallback(async (payload: CreateEventPayload) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const event = await container.events.create.execute(payload);
      setState((current) => ({ ...current, events: [event, ...current.events], isMutating: false }));
      return event;
    } catch (error) {
      const message = getErrorMessage(error);
      setState((current) => ({ ...current, isMutating: false, error: message }));
      throw error instanceof Error ? error : new Error(message);
    }
  }, []);

  const updateEvent = useCallback(async (eventId: string, payload: UpdateEventPayload) => {
    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const updated = await container.events.update.execute(eventId, payload);
      setState((current) => ({
        ...current,
        events: current.events.map((event) => (event.id === updated.id ? updated : event)),
        isMutating: false,
      }));
      return updated;
    } catch (error) {
      const message = getErrorMessage(error);
      setState((current) => ({ ...current, isMutating: false, error: message }));
      throw error instanceof Error ? error : new Error(message);
    }
  }, []);

  return {
    events: state.events,
    activeEvents,
    isLoading: state.isLoading,
    isMutating: state.isMutating,
    error: state.error,
    reload: () => loadEvents(),
    createEvent,
    updateEvent,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
