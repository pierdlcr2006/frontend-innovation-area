import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { AdminProjectSummary, AdminProjectDetail, PageResponse } from '@domain';
import type { AdminProjectSearchParams, CreateProjectPayload, UpdateProjectPayload } from '@application/dtos';
import { ApiClientError } from '@shared/errors';


type ProjectsState = {
  page: PageResponse<AdminProjectSummary>;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  selectedProject: AdminProjectDetail | null;
  isLoadingDetail: boolean;
  detailError: string | null;
};

const initialPage: PageResponse<AdminProjectSummary> = {
  content: [],
  page: 0,
  size: 5,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ha ocurrido un error inesperado.';
}

export function useAdminProjects(filters: AdminProjectSearchParams) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [state, setState] = useState<ProjectsState>({
    page: initialPage,
    isLoading: true,
    isMutating: false,
    error: null,
    selectedProject: null,
    isLoadingDetail: false,
    detailError: null
  });

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    setState((curr) => ({ ...curr, isLoading: true, error: null }));
    try {
      const page = await container.projects.search.execute(filters, signal);
      if (signal?.aborted) return;
      setState((curr) => ({ ...curr, page, isLoading: false }));
    } catch (err) {
      if (signal?.aborted) return;
      setState((curr) => ({ ...curr, isLoading: false, error: getErrorMessage(err) }));
    }
  }, [accessToken, filters]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProjects(controller.signal);
    return () => controller.abort();
  }, [loadProjects]);

  const detailRequest = useRef<AbortController | null>(null);
  useEffect(() => () => detailRequest.current?.abort(), []);

  const selectProject = useCallback(async (projectId: string) => {
    detailRequest.current?.abort();
    const request = new AbortController();
    detailRequest.current = request;
    setState((curr) => ({ ...curr, isLoadingDetail: true, detailError: null }));
    try {
      const detail = await container.projects.getById.execute(projectId, request.signal);
      if (request.signal.aborted) return null;
      setState((curr) => ({ ...curr, selectedProject: detail, isLoadingDetail: false }));
      return detail;
    } catch (err) {
      if (request.signal.aborted) return null;
      setState((curr) => ({ ...curr, isLoadingDetail: false, detailError: getErrorMessage(err) }));
      return null;
    }
  }, [accessToken]);

  const clearSelectedProject = useCallback(() => {
    detailRequest.current?.abort();
    setState((curr) => ({ ...curr, selectedProject: null, isLoadingDetail: false, detailError: null }));
  }, []);

  const changeStatus = useCallback(async (projectId: string, status: string, reason?: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const updated = await container.projects.changeStatus.execute(projectId, status, reason);
      setState((curr) => {
        // Update item in list
        const content = curr.page.content.map(p => p.id === projectId ? { ...p, status: updated.status, updatedAt: updated.updatedAt } : p);
        // Update selected detail
        const selectedProject = curr.selectedProject && curr.selectedProject.id === projectId
          ? { ...curr.selectedProject, status: updated.status, updatedAt: updated.updatedAt }
          : curr.selectedProject;
        return {
          ...curr,
          page: { ...curr.page, content },
          selectedProject,
          isMutating: false
        };
      });
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const addStage = useCallback(async (
    projectId: string,
    name: string,
    description: string,
    orderIndex: number,
    startDate?: string,
    endDate?: string
  ) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const newStage = await container.projects.addStage.execute(projectId, {
        name,
        description,
        orderIndex,
        startDate,
        endDate
      });
      setState((curr) => {
        if (curr.selectedProject && curr.selectedProject.id === projectId) {
          const stages = [...(curr.selectedProject.stages || []), newStage].sort((a, b) => a.orderIndex - b.orderIndex);
          return {
            ...curr,
            selectedProject: { ...curr.selectedProject, stages },
            isMutating: false
          };
        }
        return { ...curr, isMutating: false };
      });
      return newStage;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const evaluate = useCallback(async (projectId: string, score: number, feedback: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const evaluation = await container.projects.evaluate.execute(projectId, { score, feedback });
      setState((curr) => ({ ...curr, isMutating: false }));
      return evaluation;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const addComment = useCallback(async (projectId: string, content: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const comment = await container.projects.addComment.execute(projectId, { content });
      setState((curr) => ({ ...curr, isMutating: false }));
      return comment;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const recordKpi = useCallback(async (projectId: string, name: string, targetValue: number, currentValue: number) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const kpi = await container.projects.recordKpi.execute(projectId, { name, targetValue, currentValue });
      setState((curr) => ({ ...curr, isMutating: false }));
      return kpi;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const createProject = useCallback(async (payload: CreateProjectPayload) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const newProj = await container.projects.create.execute(payload);
      setState((curr) => {
        const content = [newProj, ...curr.page.content];
        return {
          ...curr,
          page: {
            ...curr.page,
            content,
            totalElements: curr.page.totalElements + 1
          },
          isMutating: false
        };
      });
      return newProj;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const updateProject = useCallback(async (projectId: string, payload: UpdateProjectPayload) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const updated = await container.projects.update.execute(projectId, payload);
      setState((curr) => {
        const content = curr.page.content.map(p => p.id === projectId ? updated : p);
        const selectedProject = curr.selectedProject && curr.selectedProject.id === projectId
          ? { ...curr.selectedProject, ...updated, description: updated.executiveSummary }
          : curr.selectedProject;
        return {
          ...curr,
          page: { ...curr.page, content },
          selectedProject,
          isMutating: false
        };
      });
      return updated;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const deleteProject = useCallback(async (projectId: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      await container.projects.remove.execute(projectId);
      setState((curr) => {
        const content = curr.page.content.filter(p => p.id !== projectId);
        const selectedProject = curr.selectedProject && curr.selectedProject.id === projectId
          ? null
          : curr.selectedProject;
        return {
          ...curr,
          page: {
            ...curr.page,
            content,
            totalElements: Math.max(0, curr.page.totalElements - 1)
          },
          selectedProject,
          isMutating: false
        };
      });
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const assignMentor = useCallback(async (projectId: string, mentorUserId: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      // El backend deja la asignación PENDING hasta que el docente la acepte: no cambia el proyecto.
      const assignment = await container.projects.assignMentor.execute(projectId, mentorUserId);
      setState((curr) => ({ ...curr, isMutating: false }));
      return assignment;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const addMember = useCallback(async (projectId: string, fullName: string, email: string, role: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const member = await container.projects.addMember.execute(projectId, { fullName, email, role });
      setState((curr) => {
        if (curr.selectedProject && curr.selectedProject.id === projectId) {
          const members = [...(curr.selectedProject.members || []), member];
          return {
            ...curr,
            selectedProject: { ...curr.selectedProject, members },
            isMutating: false
          };
        }
        return { ...curr, isMutating: false };
      });
      return member;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const removeMember = useCallback(async (projectId: string, userId: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      await container.projects.removeMember.execute(projectId, userId);
      setState((curr) => {
        if (curr.selectedProject && curr.selectedProject.id === projectId) {
          const members = (curr.selectedProject.members || []).filter(m => m.userId !== userId && m.id !== userId);
          return {
            ...curr,
            selectedProject: { ...curr.selectedProject, members },
            isMutating: false
          };
        }
        return { ...curr, isMutating: false };
      });
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  // Read-only helpers
  const fetchStages = useCallback(async (projectId: string) => {
    return container.projects.listStages.execute(projectId);
  }, [accessToken]);

  const fetchDocuments = useCallback(async (projectId: string) => {
    return container.projects.listDocuments.execute(projectId);
  }, [accessToken]);

  const fetchEvaluations = useCallback(async (projectId: string) => {
    return container.projects.listEvaluations.execute(projectId);
  }, [accessToken]);

  const fetchTimeline = useCallback(async (projectId: string) => {
    return container.projects.listTimeline.execute(projectId);
  }, [accessToken]);

  const fetchKpis = useCallback(async (projectId: string) => {
    return container.projects.listKpis.execute(projectId);
  }, [accessToken]);

  return {
    ...state,
    selectProject,
    clearSelectedProject,
    changeStatus,
    addStage,
    evaluate,
    addComment,
    recordKpi,
    createProject,
    updateProject,
    deleteProject,
    assignMentor,
    addMember,
    removeMember,
    fetchStages,
    fetchDocuments,
    fetchEvaluations,
    fetchTimeline,
    fetchKpis,
    clearError: () => setState((curr) => ({ ...curr, error: null })),
    reload: () => loadProjects()
  };
}
