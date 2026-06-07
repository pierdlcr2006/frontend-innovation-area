import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { EventCall, EventChallenge } from '@domain';
import type { CreateCallPayload, CreateChallengePayload } from '@application/dtos';

export type EditionScopeKind = 'calls' | 'challenges';

type ScopeItem = EventCall | EventChallenge;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Hook del submódulo Convocatorias y retos: lista los calls/challenges de una
 * edición (según `kind`) y permite crear y cambiar su estado vía el container.
 */
export function useEditionScope(editionId: string | null, kind: EditionScopeKind | null) {
  const [items, setItems] = useState<ScopeItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!editionId || !kind) {
      setItems([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = kind === 'calls'
        ? await container.events.listCalls.execute(editionId, signal)
        : await container.events.listChallenges.execute(editionId, signal);
      if (signal?.aborted) return;
      setItems(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [editionId, kind]);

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

  const createCall = useCallback((payload: CreateCallPayload) => {
    if (!editionId) return Promise.reject(new Error('Sin edición seleccionada.'));
    return withMutation(() => container.events.createCall.execute(editionId, payload));
  }, [editionId, withMutation]);

  const createChallenge = useCallback((payload: CreateChallengePayload) => {
    if (!editionId) return Promise.reject(new Error('Sin edición seleccionada.'));
    return withMutation(() => container.events.createChallenge.execute(editionId, payload));
  }, [editionId, withMutation]);

  const changeStatus = useCallback((id: string, status: string) => {
    if (!editionId) return Promise.reject(new Error('Sin edición seleccionada.'));
    return withMutation(() => (kind === 'calls'
      ? container.events.changeCallStatus.execute(editionId, id, status)
      : container.events.changeChallengeStatus.execute(editionId, id, status)));
  }, [editionId, kind, withMutation]);

  return { items, isLoading, isMutating, error, reload: () => load(), createCall, createChallenge, changeStatus };
}
