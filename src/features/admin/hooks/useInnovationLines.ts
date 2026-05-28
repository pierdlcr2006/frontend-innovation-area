import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError } from '../../../lib/api';
import { useAuthStore } from '../../../store/useAuthStore';
import * as innovationLinesApi from '../api/innovationLinesApi';
import type { CreateInnovationLinePayload, InnovationLine } from '../types';

type InnovationLinesState = {
  lines: InnovationLine[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useInnovationLines() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<InnovationLinesState>({
    lines: [],
    isLoading: true,
    isMutating: false,
    error: null,
  });

  const activeLines = useMemo(
    () => state.lines.filter((line) => line.active),
    [state.lines]
  );

  const loadLines = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({
        ...current,
        lines: [],
        isLoading: false,
        error: 'Sesión no disponible.',
      }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return innovationLinesApi.listInnovationLines(accessToken, signal)
      .then((lines) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, lines, isLoading: false }));
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({
          ...current,
          lines: [],
          isLoading: false,
          error: getErrorMessage(error),
        }));
      });
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadLines(controller.signal);
    return () => controller.abort();
  }, [loadLines]);

  const createLine = useCallback(async (payload: CreateInnovationLinePayload) => {
    if (!accessToken) {
      setState((current) => ({ ...current, error: 'Sesión no disponible.' }));
      return null;
    }

    setState((current) => ({ ...current, isMutating: true, error: null }));

    try {
      const line = await innovationLinesApi.createInnovationLine(accessToken, payload);
      setState((current) => ({
        ...current,
        lines: [line, ...current.lines],
        isMutating: false,
      }));
      return line;
    } catch (error) {
      const message = getErrorMessage(error);
      setState((current) => ({
        ...current,
        isMutating: false,
        error: message,
      }));
      // Re-throw so callers can catch the exact backend message
      throw error instanceof Error ? error : new Error(message);
    }
  }, [accessToken]);

  return {
    lines: state.lines,
    activeLines,
    isLoading: state.isLoading,
    isMutating: state.isMutating,
    error: state.error,
    reload: () => loadLines(),
    createLine,
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
