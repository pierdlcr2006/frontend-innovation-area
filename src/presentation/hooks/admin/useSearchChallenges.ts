/* src/presentation/hooks/admin/useSearchChallenges.ts */
import { useCallback, useEffect, useState, useMemo } from 'react';
import { ApiClientError } from '@shared/errors';
import { container } from '@infrastructure/di/container';
import type { EventChallengeSummary, InnovationEvent, EventEditionListItem } from '@domain';
import type { SearchChallengesParams, CreateChallengePayload } from '@application/dtos';

type State = {
  challenges: EventChallengeSummary[];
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

export function useSearchChallenges(initialParams: SearchChallengesParams = {}) {
  const [params, setParams] = useState<SearchChallengesParams>({
    page: 0,
    size: 20,
    sort: 'createdAt,desc',
    ...initialParams
  });

  const [state, setState] = useState<State>({
    challenges: [],
    totalElements: 0,
    totalPages: 0,
    events: [],
    editions: [],
    isLoading: true,
    error: null
  });

  const [isMutating, setIsMutating] = useState(false);

  // Carga de catálogos
  const loadCatalogs = useCallback(async (signal?: AbortSignal) => {
    try {
      const [events, editionsPage] = await Promise.all([
        container.events.list.execute(signal),
        container.events.searchEditions.execute({ size: 1000, sort: 'startDate,desc', includePast: true, activeOnly: false }, signal),
      ]);
      return { events, editions: editionsPage.content ?? [] };
    } catch (err) {
      console.error('Error cargando catálogos de retos:', err);
      return { events: [], editions: [] };
    }
  }, []);

  // Carga paginada de retos
  const loadChallenges = useCallback(async (currentParams: SearchChallengesParams, signal?: AbortSignal) => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const [pageResponse, catalogs] = await Promise.all([
        container.events.searchChallenges.execute(currentParams, signal),
        state.events.length > 0 && state.editions.length > 0
          ? Promise.resolve({ events: state.events, editions: state.editions })
          : loadCatalogs(signal)
      ]);

      if (signal?.aborted) return;

      setState({
        challenges: pageResponse.content ?? [],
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
    void loadChallenges(params, controller.signal);
    return () => controller.abort();
  }, [params, loadChallenges]);

  const updateFilters = useCallback((newParams: Partial<SearchChallengesParams>) => {
    setParams((current) => ({
      ...current,
      ...newParams,
      page: newParams.page !== undefined ? newParams.page : 0 // reset page when filters change
    }));
  }, []);

  const createChallenge = useCallback(async (editionId: string, payload: CreateChallengePayload) => {
    setIsMutating(true);
    try {
      const challenge = await container.events.createChallenge.execute(editionId, payload);
      void loadChallenges(params);
      return challenge;
    } finally {
      setIsMutating(false);
    }
  }, [params, loadChallenges]);

  const changeStatus = useCallback(async (editionId: string, challengeId: string, status: string) => {
    setIsMutating(true);
    try {
      const updated = await container.events.changeChallengeStatus.execute(editionId, challengeId, status);
      void loadChallenges(params);
      return updated;
    } finally {
      setIsMutating(false);
    }
  }, [params, loadChallenges]);

  const activeEvents = useMemo(() => state.events.filter((event) => event.active), [state.events]);

  return {
    challenges: state.challenges,
    totalElements: state.totalElements,
    totalPages: state.totalPages,
    events: activeEvents,
    editions: state.editions,
    params,
    isLoading: state.isLoading,
    error: state.error,
    isMutating,
    updateFilters,
    createChallenge,
    changeStatus,
    reload: () => loadChallenges(params)
  };
}
