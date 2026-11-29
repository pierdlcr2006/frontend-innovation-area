/* src/presentation/hooks/admin/useSearchCalls.ts */
import { useCallback, useEffect, useState, useMemo } from 'react';
import { ApiClientError } from '@shared/errors';
import { container } from '@infrastructure/di/container';
import type { EventCallSummary, InnovationEvent, EventEditionListItem } from '@domain';
import type { SearchCallsParams, CreateCallPayload, UpdateCallPayload } from '@application/dtos';

type State = {
  calls: EventCallSummary[];
  totalElements: number;
  totalPages: number;
  events: InnovationEvent[];
  editions: EventEditionListItem[];
  isLoading: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useSearchCalls(initialParams: SearchCallsParams = {}) {
  const [params, setParams] = useState<SearchCallsParams>({
    page: 0,
    size: 20,
    sort: 'startDate,desc',
    ...initialParams
  });

  const [state, setState] = useState<State>({
    calls: [],
    totalElements: 0,
    totalPages: 0,
    events: [],
    editions: [],
    isLoading: true,
    error: null
  });

  const [isMutating, setIsMutating] = useState(false);

  // Carga inicial de catálogos (eventos y todas las ediciones para filtros/creación)
  const loadCatalogs = useCallback(async (signal?: AbortSignal) => {
    try {
      const [events, editionsPage] = await Promise.all([
        container.events.list.execute(signal),
        container.events.searchEditions.execute({ size: 1000, sort: 'startDate,desc', includePast: true, activeOnly: false }, signal),
      ]);
      return { events, editions: editionsPage.content ?? [] };
    } catch (err) {
      console.error('Error cargando catálogos de convocatorias:', err);
      return { events: [], editions: [] };
    }
  }, []);

  // Carga paginada de convocatorias
  const loadCalls = useCallback(async (currentParams: SearchCallsParams, signal?: AbortSignal) => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const [pageResponse, catalogs] = await Promise.all([
        container.events.searchCalls.execute(currentParams, signal),
        // Si ya tenemos los catálogos en el estado, no los volvemos a cargar del backend
        state.events.length > 0 && state.editions.length > 0
          ? Promise.resolve({ events: state.events, editions: state.editions })
          : loadCatalogs(signal)
      ]);

      if (signal?.aborted) return;

      setState({
        calls: pageResponse.content ?? [],
        totalElements: pageResponse.totalElements ?? 0,
        totalPages: pageResponse.totalPages ?? 0,
        events: catalogs.events,
        editions: catalogs.editions,
        isLoading: false,
        error: null
      });
    } catch (error) {
      if (signal?.aborted) return;
      setState((current) => ({
        ...current,
        isLoading: false,
        error: getErrorMessage(error)
      }));
    }
  }, [state.events.length, state.editions.length, loadCatalogs]);

  useEffect(() => {
    const controller = new AbortController();
    void loadCalls(params, controller.signal);
    return () => controller.abort();
  }, [params, loadCalls]);

  const updateFilters = useCallback((newParams: Partial<SearchCallsParams>) => {
    setParams((current) => ({
      ...current,
      ...newParams,
      page: newParams.page !== undefined ? newParams.page : 0 // reset page when filters change
    }));
  }, []);

  const createCall = useCallback(async (editionId: string, payload: CreateCallPayload) => {
    setIsMutating(true);
    try {
      const call = await container.events.createCall.execute(editionId, payload);
      // Recargar la lista con los parámetros vigentes
      void loadCalls(params);
      return call;
    } finally {
      setIsMutating(false);
    }
  }, [params, loadCalls]);

  const updateCall = useCallback(async (editionId: string, callId: string, payload: UpdateCallPayload) => {
    setIsMutating(true);
    try {
      const call = await container.events.updateCall.execute(editionId, callId, payload);
      void loadCalls(params);
      return call;
    } finally {
      setIsMutating(false);
    }
  }, [params, loadCalls]);

  const changeStatus = useCallback(async (editionId: string, callId: string, status: string) => {
    setIsMutating(true);
    try {
      const updated = await container.events.changeCallStatus.execute(editionId, callId, status);
      void loadCalls(params);
      return updated;
    } finally {
      setIsMutating(false);
    }
  }, [params, loadCalls]);

  const activeEvents = useMemo(() => state.events.filter((event) => event.active), [state.events]);

  return {
    calls: state.calls,
    totalElements: state.totalElements,
    totalPages: state.totalPages,
    events: activeEvents,
    editions: state.editions,
    params,
    isLoading: state.isLoading,
    error: state.error,
    isMutating,
    updateFilters,
    createCall,
    updateCall,
    changeStatus,
    reload: () => loadCalls(params)
  };
}
