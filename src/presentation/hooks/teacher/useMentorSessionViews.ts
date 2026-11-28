import { useCallback, useEffect, useState } from 'react';
import type { MentorSession, MentorSessionRow } from '@domain';
import type { MentorSessionPageQuery, MentorSessionRangeParams } from '@application/dtos';
import { container } from '@infrastructure/di/container';
import type { PageResponse } from '@shared/pagination';

function useSessionQuery<T>(key: string, enabled: boolean, load: (signal: AbortSignal) => Promise<T>) {
  const [response, setResponse] = useState<{ key: string; data?: T; error?: string }>();
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    load(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResponse({ key, data });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setResponse({ key, error: error instanceof Error ? error.message : 'No se pudieron cargar las sesiones.' });
      }
    });
    return () => controller.abort();
  }, [enabled, key, load]);
  const current = response?.key === key ? response : undefined;
  return { data: current?.data, error: current?.error, isLoading: enabled && !current };
}

export function useMentorSessionPage(query: MentorSessionPageQuery, revision: number, enabled: boolean) {
  const { from, to, q, status, containing, page, size } = query;
  const key = JSON.stringify([from, to, q, status, containing, page, size, revision]);
  const load = useCallback((signal: AbortSignal) => container.mentors.listMySessionsPage.execute(
    { from, to, q, status, containing, page, size }, signal,
  ), [from, to, q, status, containing, page, size]);
  return useSessionQuery<PageResponse<MentorSessionRow>>(key, enabled, load);
}

export function useMentorSessionWeek(range: MentorSessionRangeParams, revision: number, enabled: boolean) {
  const { from, to } = range;
  const key = JSON.stringify([from, to, revision]);
  const load = useCallback((signal: AbortSignal) => container.mentors.listMySessions.execute({ from, to }, signal), [from, to]);
  return useSessionQuery<MentorSession[]>(key, enabled, load);
}
