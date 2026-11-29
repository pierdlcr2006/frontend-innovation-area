import { useEffect, useRef, useState, type SetStateAction } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { KanbanBoard, ProgressWorkspace } from '@domain/entities/kanban';

export function useProgressBoards(projectId: string) {
  const [boards, setBoards] = useState<KanbanBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [generation, setGeneration] = useState(0);
  const snapshot = useRef<ProgressWorkspace | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const failed = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void container.progressBoards.load.execute(projectId, controller.signal).then((workspace) => {
      if (controller.signal.aborted) return;
      snapshot.current = workspace;
      failed.current = false;
      setError('');
      setBoards(workspace.boards);
    }).catch(() => {
      if (!controller.signal.aborted) {
        failed.current = true;
        setError('No se pudieron cargar los tableros del proyecto.');
      }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [projectId, generation]);

  function updateBoards(update: SetStateAction<KanbanBoard[]>) {
    if (!snapshot.current || failed.current) return;
    const next = typeof update === 'function' ? update(snapshot.current.boards) : update;
    snapshot.current = { ...snapshot.current, boards: next };
    setBoards(next);
    pending.current++;
    setSaving(true);
    queue.current = queue.current.then(async () => {
      if (failed.current || !snapshot.current) return;
      try {
        const saved = await container.progressBoards.save.execute(projectId, { revision: snapshot.current.revision, boards: next });
        snapshot.current = { ...snapshot.current, revision: saved.revision };
      } catch (cause) {
        failed.current = true;
        setError(cause instanceof ApiClientError && cause.status === 409
          ? 'El equipo guardó otra revisión. Recarga la versión compartida antes de seguir editando.'
          : 'Hay cambios sin guardar. Recarga la versión compartida para continuar.');
      }
    }).finally(() => {
      pending.current--;
      if (pending.current === 0) setSaving(false);
    });
  }

  return { boards, setBoards: updateBoards, loading, saving, error, reload: () => setGeneration((value) => value + 1) };
}
