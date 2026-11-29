/* src/infrastructure/store/useProjectsStore.ts */
import { create } from 'zustand';

export type ViewType = 'grid' | 'list' | 'deliverables';

interface ProjectsState {
  viewMode: ViewType;
  setViewMode: (view: ViewType) => void;
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  viewMode: 'grid',
  setViewMode: (view) => set({ viewMode: view }),
}));
