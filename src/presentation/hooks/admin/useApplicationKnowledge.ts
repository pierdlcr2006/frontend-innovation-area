import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import { container } from '@infrastructure/di/container';
import type { ProjectKnowledgeChunk, ProjectKnowledgeReindex } from '@domain';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError && error.message) return error.message;
  return translateApiError(error, 'No pudimos completar la operación.');
}

/**
 * Hook del panel de conocimiento: lista los fragmentos vectorizados de una
 * postulación (el documento de propuesta indexado) y permite reindexarlos. Solo
 * se activa cuando hay una postulación en el alcance (`applicationId`).
 */
export function useApplicationKnowledge(applicationId: string | null) {
  const [chunks, setChunks] = useState<ProjectKnowledgeChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReindexing, setIsReindexing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChunks = useCallback(async (id: string, signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await container.intelligence.listKnowledgeChunks.execute(id, signal);
      if (signal?.aborted) return;
      setChunks(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!applicationId) {
      setChunks([]);
      setError(null);
      return;
    }
    const controller = new AbortController();
    void loadChunks(applicationId, controller.signal);
    return () => controller.abort();
  }, [applicationId, loadChunks]);

  const reindex = useCallback(async (): Promise<ProjectKnowledgeReindex | null> => {
    if (!applicationId) return null;
    setIsReindexing(true);
    try {
      const result = await container.intelligence.reindexKnowledge.execute(applicationId);
      await loadChunks(applicationId);
      return result;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setIsReindexing(false);
    }
  }, [applicationId, loadChunks]);

  return {
    chunks,
    isLoading,
    isReindexing,
    error,
    reload: () => (applicationId ? loadChunks(applicationId) : Promise.resolve()),
    reindex,
  };
}
