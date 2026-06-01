/* src/infrastructure/store/useUIStore.ts */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UIState {
  sidebarPinned: boolean;
  activeOnboardingTour: string | null;
  completedOnboardingTours: string[];
  onboardingReplayToken: number;
  setSidebarPinned: (pinned: boolean) => void;
  startOnboardingTour: (tourKey: string, force?: boolean) => void;
  completeOnboardingTour: (tourKey: string) => void;
  stopOnboardingTour: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarPinned: false,
      activeOnboardingTour: null,
      completedOnboardingTours: [],
      onboardingReplayToken: 0,
      setSidebarPinned: (pinned) => set({ sidebarPinned: pinned }),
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
