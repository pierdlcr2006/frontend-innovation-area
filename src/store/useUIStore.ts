/* src/store/useUIStore.ts */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UIState {
  sidebarPinned: boolean;
  setSidebarPinned: (pinned: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarPinned: false,
      setSidebarPinned: (pinned) => set({ sidebarPinned: pinned }),
    }),
    {
      name: 'cdi-ui-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
