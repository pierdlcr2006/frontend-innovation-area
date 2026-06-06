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
 * Hook del panel de conocimiento: lista los fragmentos vectorizados de un
 * proyecto y permite reindexarlos. Solo se activa cuando hay un proyecto en el
 * alcance (`projectId`).
 */
export function useProjectKnowledge(projectId: string | null) {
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
    if (!projectId) {
      setChunks([]);
      setError(null);
      return;
    }
    const controller = new AbortController();
    void loadChunks(projectId, controller.signal);
    return () => controller.abort();
  }, [projectId, loadChunks]);

  const reindex = useCallback(async (): Promise<ProjectKnowledgeReindex | null> => {
    if (!projectId) return null;
    setIsReindexing(true);
    try {
      const result = await container.intelligence.reindexKnowledge.execute(projectId);
      await loadChunks(projectId);
      return result;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setIsReindexing(false);
    }
  }, [projectId, loadChunks]);

  return {
    chunks,
    isLoading,
    isReindexing,
    error,
    reload: () => (projectId ? loadChunks(projectId) : Promise.resolve()),
    reindex,
  };
}
