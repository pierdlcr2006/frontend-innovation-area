/* src/infrastructure/store/useUserImportTrackerStore.ts */
import { create } from 'zustand';
import { container } from '@infrastructure/di/container';
import type { UserImportBatch } from '@domain';

const TERMINAL_STATUSES = new Set(['COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED']);
const POLL_INTERVAL_MS = 2500;

export type TrackedUserImport = {
  batchId: string;
  fileName: string;
  batch: UserImportBatch;
};

interface UserImportTrackerState {
  imports: TrackedUserImport[];
  trackBatch: (batch: UserImportBatch) => void;
  dismiss: (batchId: string) => void;
}

// Los timers de polling viven fuera del store: no son estado serializable y
// deben sobrevivir aunque ningún componente que lea el store esté montado
// (el usuario puede navegar a otra pantalla mientras la importación procesa).
const pollTimers = new Map<string, number>();

function schedulePoll(batchId: string) {
  const existing = pollTimers.get(batchId);
  if (existing !== undefined) window.clearTimeout(existing);

  const tick = async () => {
    try {
      const batch = await container.users.imports.getBatch.execute(batchId);
      useUserImportTrackerStore.setState((state) => ({
        imports: state.imports.map((item) => (item.batchId === batchId ? { ...item, batch } : item)),
      }));
      if (!TERMINAL_STATUSES.has(batch.status)) {
        pollTimers.set(batchId, window.setTimeout(tick, POLL_INTERVAL_MS));
      } else {
        pollTimers.delete(batchId);
      }
    } catch {
      // Reintenta en el siguiente ciclo; el usuario puede cerrar la tarjeta si prefiere desistir.
      pollTimers.set(batchId, window.setTimeout(tick, POLL_INTERVAL_MS));
    }
  };

  pollTimers.set(batchId, window.setTimeout(tick, POLL_INTERVAL_MS));
}

export const useUserImportTrackerStore = create<UserImportTrackerState>((set) => ({
  imports: [],
  trackBatch: (batch) => {
    set((state) => ({
      imports: [...state.imports.filter((item) => item.batchId !== batch.id), {
        batchId: batch.id,
        fileName: batch.originalFileName,
        batch,
      }],
    }));
    if (!TERMINAL_STATUSES.has(batch.status)) {
      schedulePoll(batch.id);
    }
  },
  dismiss: (batchId) => {
    const timer = pollTimers.get(batchId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pollTimers.delete(batchId);
    }
    set((state) => ({ imports: state.imports.filter((item) => item.batchId !== batchId) }));
  },
}));
