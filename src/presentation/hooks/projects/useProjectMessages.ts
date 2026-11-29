import { useCallback, useEffect, useRef, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { ProjectMessage } from '@domain';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Conversación del proyecto con sondeo por cursor: cada ciclo pide solo lo posterior al último id recibido.
export function useProjectMessages(projectId: string | null, options: { pollMs?: number } = {}) {
  const pollMs = options.pollMs ?? 5000;
  const [state, setState] = useState<{ projectId: string; messages: ProjectMessage[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cursor = useRef<string | null>(null);

  const merge = useCallback((id: string, incoming: ProjectMessage[], next: string | null) => {
    if (next) cursor.current = next;
    setState((curr) => {
      const base = curr && curr.projectId === id ? curr.messages : [];
      const known = new Set(base.map((m) => m.id));
      const messages = [...base, ...incoming.filter((m) => !known.has(m.id))];
      messages.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
      return { projectId: id, messages };
    });
  }, []);

  useEffect(() => {
    if (!projectId) return undefined;
    const controller = new AbortController();
    cursor.current = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cycle = async () => {
      try {
        const params = cursor.current ? { afterId: cursor.current } : {};
        const page = await container.messages.list.execute(projectId, params, controller.signal);
        if (controller.signal.aborted) return;
        setError(null);
        merge(projectId, page.content ?? [], page.nextCursor ?? null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(errorText(err, 'No se pudo actualizar la conversación.'));
        setState((curr) => curr?.projectId === projectId ? curr : { projectId, messages: [] });
      }
      if (!controller.signal.aborted) timer = setTimeout(cycle, pollMs);
    };
    void cycle();
    return () => { controller.abort(); if (timer) clearTimeout(timer); };
  }, [projectId, pollMs, merge]);

  const send = useCallback(async (text: string, files?: File[]) => {
    if (!projectId) return;
    try {
      const created = await container.messages.send.execute(projectId, text, files);
      merge(projectId, [created], null);
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo enviar el mensaje.'));
    }
  }, [projectId, merge]);

  const messages = state && state.projectId === projectId ? state.messages : [];
  return { messages, isLoading: Boolean(projectId) && state?.projectId !== projectId, error, send };
}
