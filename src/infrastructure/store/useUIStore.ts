/* src/infrastructure/store/useUIStore.ts */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type HeaderBreadcrumbItem = {
  label: string;
  href?: string;
  active?: boolean;
  onClick?: (e: any) => void;
};

interface UIState {
  sidebarPinned: boolean;
  // Breadcrumbs publicados por la página activa (PageWrapper) para mostrarlos en
  // el header (Topbar), junto al botón de tutorial. Transitorio (no se persiste).
  headerBreadcrumbs: HeaderBreadcrumbItem[] | null;
  activeOnboardingTour: string | null;
  completedOnboardingTours: string[];
  onboardingReplayToken: number;
  setSidebarPinned: (pinned: boolean) => void;
  setHeaderBreadcrumbs: (items: HeaderBreadcrumbItem[] | null) => void;
  startOnboardingTour: (tourKey: string, force?: boolean) => void;
  completeOnboardingTour: (tourKey: string) => void;
  stopOnboardingTour: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarPinned: false,
      headerBreadcrumbs: null,
      activeOnboardingTour: null,
      completedOnboardingTours: [],
      onboardingReplayToken: 0,
      setSidebarPinned: (pinned) => set({ sidebarPinned: pinned }),
      setHeaderBreadcrumbs: (items) => set({ headerBreadcrumbs: items }),
      startOnboardingTour: (tourKey, force = false) => {
        if (!force && get().completedOnboardingTours.includes(tourKey)) return;
        set((state) => ({
          activeOnboardingTour: tourKey,
          onboardingReplayToken: state.onboardingReplayToken + 1,
        }));
      },
      completeOnboardingTour: (tourKey) => set((state) => ({
        activeOnboardingTour: state.activeOnboardingTour === tourKey ? null : state.activeOnboardingTour,
        completedOnboardingTours: state.completedOnboardingTours.includes(tourKey)
          ? state.completedOnboardingTours
          : [...state.completedOnboardingTours, tourKey],
      })),
      stopOnboardingTour: () => set({ activeOnboardingTour: null }),
    }),
    {
      name: 'cdi-ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarPinned: state.sidebarPinned,
        completedOnboardingTours: state.completedOnboardingTours,
      }),
    }
  )
);
