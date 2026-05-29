import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/useAuthStore';
import { ApiClientError } from '../../../lib/api';
import * as projectsApi from '../api/projectsApi';
import type { ProjectDocument } from '../types';

type DocumentsState = {
  documents: ProjectDocument[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

export function useAdminProjectDocuments(projectId?: string | null) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<DocumentsState>({
    documents: [],
    isLoading: false,
    isMutating: false,
    error: null,
  });

  const loadDocuments = useCallback(async (signal?: AbortSignal) => {
    if (!projectId) {
      setState((current) => ({ ...current, documents: [], isLoading: false, error: null }));
      return;
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const documents = await projectsApi.listProjectDocuments(accessToken, projectId, signal);
      if (signal?.aborted) return;
      setState((current) => ({ ...current, documents, isLoading: false }));
    } catch (error) {
      if (signal?.aborted) return;
      setState((current) => ({ ...current, isLoading: false, error: getErrorMessage(error) }));
    }
  }, [accessToken, projectId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadDocuments(controller.signal);
    return () => controller.abort();
  }, [loadDocuments]);

  const uploadDocument = useCallback(async (file: File, documentType: string) => {
    if (!projectId) return null;

    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      const registered = await projectsApi.uploadProjectDocumentFile(accessToken, projectId, file, documentType);
      setState((current) => ({
        ...current,
        documents: [registered, ...current.documents.filter((document) => document.id !== registered.id)],
        isMutating: false,
      }));
      return registered;
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, projectId]);

  const deleteDocument = useCallback(async (documentId: string) => {
    if (!projectId) return;

    setState((current) => ({ ...current, isMutating: true, error: null }));
    try {
      await projectsApi.deleteProjectDocument(accessToken, projectId, documentId);
      setState((current) => ({
        ...current,
        documents: current.documents.filter((document) => document.id !== documentId),
        isMutating: false,
      }));
    } catch (error) {
      setState((current) => ({ ...current, isMutating: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, projectId]);

  return {
    ...state,
    uploadDocument,
    deleteDocument,
    reload: () => loadDocuments(),
    clearError: () => setState((current) => ({ ...current, error: null })),
  };
}
