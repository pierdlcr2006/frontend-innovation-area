import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary, ApplicationDetail, PageResponse } from '@domain';
import type { ApplicationSearchParams, CreateProjectPayload, ReviewApplicationInput } from '@application/dtos';

type ApplicationsState = {
  page: PageResponse<ApplicationSummary>;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  selected: ApplicationDetail | null;
  isLoadingDetail: boolean;
  detailError: string | null;
};

const initialPage: PageResponse<ApplicationSummary> = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

/**
 * Hook del submódulo Postulaciones: lista/pagina/filtra (GET /v1/applications),
 * carga el detalle (GET /v1/applications/{id}) y registra revisiones
 * (POST /v1/applications/{id}/review) a través del container.
 */
export function useAdminApplications(filters: ApplicationSearchParams) {
  const [state, setState] = useState<ApplicationsState>({
    page: initialPage,
    isLoading: true,
    isMutating: false,
    error: null,
    selected: null,
    isLoadingDetail: false,
    detailError: null,
  });

  const load = useCallback(async (signal?: AbortSignal) => {
    setState((curr) => ({ ...curr, isLoading: true, error: null }));
    try {
      const page = await container.applications.search.execute(filters, signal);
      if (signal?.aborted) return;
      setState((curr) => ({ ...curr, page, isLoading: false }));
    } catch (err) {
      if (signal?.aborted) return;
      setState((curr) => ({ ...curr, isLoading: false, error: getErrorMessage(err) }));
    }
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const selectApplication = useCallback(async (applicationId: string) => {
    setState((curr) => ({ ...curr, isLoadingDetail: true, detailError: null, selected: null }));
    try {
      const detail = await container.applications.getById.execute(applicationId);
      setState((curr) => ({ ...curr, selected: detail, isLoadingDetail: false }));
      return detail;
    } catch (err) {
      setState((curr) => ({ ...curr, isLoadingDetail: false, detailError: getErrorMessage(err) }));
      return null;
    }
  }, []);

  const convert = async (applicationId: string, input: CreateProjectPayload) => {
    setState((current) => ({ ...current, isMutating: true }));
    try {
      return await container.applications.convertToProject.execute(applicationId, input);
    } finally {
      setState((current) => ({ ...current, isMutating: false }));
    }
  };

  const getConvertedProject = (applicationId: string) =>
    container.applications.getConvertedProject.execute(applicationId);

  const clearSelected = useCallback(() => {
    setState((curr) => ({ ...curr, selected: null, detailError: null }));
  }, []);

  const review = useCallback(async (applicationId: string, input: ReviewApplicationInput) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const updated = await container.applications.review.execute(applicationId, input);
      setState((curr) => {
        const content = curr.page.content.map((a) =>
          a.id === applicationId ? { ...a, status: updated.status, updatedAt: updated.updatedAt } : a,
        );
        const selected = curr.selected?.id === applicationId ? updated : curr.selected;
        return { ...curr, page: { ...curr.page, content }, selected, isMutating: false };
      });
      return updated;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, []);

  return {
    page: state.page,
    isLoading: state.isLoading,
    isMutating: state.isMutating,
    error: state.error,
    selected: state.selected,
    isLoadingDetail: state.isLoadingDetail,
    detailError: state.detailError,
    selectApplication,
    clearSelected,
    convert,
    getConvertedProject,
    review,
    reload: () => load(),
  };
}
