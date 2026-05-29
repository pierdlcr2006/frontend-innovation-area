import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/useAuthStore';
import * as projectsApi from '../api/projectsApi';
import type {
  AdminProjectSearchParams,
  AdminProjectSummary,
  AdminProjectDetail,
  PageResponse,
  CreateProjectPayload,
  UpdateProjectPayload
} from '../types';
import { ApiClientError } from '../../../lib/api';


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
      const page = await projectsApi.searchProjects(accessToken, filters, signal);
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

  const selectProject = useCallback(async (projectId: string) => {
    setState((curr) => ({ ...curr, isLoadingDetail: true, detailError: null }));
    try {
      const detail = await projectsApi.getProjectById(accessToken, projectId);
      setState((curr) => ({ ...curr, selectedProject: detail, isLoadingDetail: false }));
      return detail;
    } catch (err) {
      setState((curr) => ({ ...curr, isLoadingDetail: false, detailError: getErrorMessage(err) }));
      return null;
    }
  }, [accessToken]);

  const clearSelectedProject = useCallback(() => {
    setState((curr) => ({ ...curr, selectedProject: null, detailError: null }));
  }, []);

  const changeStatus = useCallback(async (projectId: string, status: string, reason?: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const updated = await projectsApi.changeProjectStatus(accessToken, projectId, status, reason);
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
      const newStage = await projectsApi.addProjectStage(accessToken, projectId, {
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
      const evaluation = await projectsApi.evaluateProject(accessToken, projectId, { score, feedback });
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
      const comment = await projectsApi.addProjectComment(accessToken, projectId, { content });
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
      const kpi = await projectsApi.recordProjectKpi(accessToken, projectId, { name, targetValue, currentValue });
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
      const newProj = await projectsApi.createProject(accessToken, payload);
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
      const updated = await projectsApi.updateProject(accessToken, projectId, payload);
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
      await projectsApi.deleteProject(accessToken, projectId);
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
      const updatedProject = await projectsApi.assignProjectMentor(accessToken, projectId, mentorUserId);
      setState((curr) => {
        const selectedProject = curr.selectedProject && curr.selectedProject.id === projectId
          ? updatedProject
          : curr.selectedProject;
        return {
          ...curr,
          selectedProject,
          isMutating: false
        };
      });
      return updatedProject;
    } catch (err) {
      setState((curr) => ({ ...curr, isMutating: false }));
      throw err;
    }
  }, [accessToken]);

  const addMember = useCallback(async (projectId: string, fullName: string, email: string, role: string) => {
    setState((curr) => ({ ...curr, isMutating: true }));
    try {
      const member = await projectsApi.addProjectMember(accessToken, projectId, { fullName, email, role });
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
      await projectsApi.removeProjectMember(accessToken, projectId, userId);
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
    return projectsApi.listProjectStages(accessToken, projectId);
  }, [accessToken]);

  const fetchDocuments = useCallback(async (projectId: string) => {
    return projectsApi.listProjectDocuments(accessToken, projectId);
  }, [accessToken]);

  const fetchEvaluations = useCallback(async (projectId: string) => {
    return projectsApi.listProjectEvaluations(accessToken, projectId);
  }, [accessToken]);

  const fetchTimeline = useCallback(async (projectId: string) => {
    return projectsApi.listProjectTimeline(accessToken, projectId);
  }, [accessToken]);

  const fetchKpis = useCallback(async (projectId: string) => {
    return projectsApi.listProjectKpis(accessToken, projectId);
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
