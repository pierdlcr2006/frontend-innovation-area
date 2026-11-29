import { useEffect, useMemo, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

export function useStudentResource<T>(load: ((signal: AbortSignal) => Promise<T>) | undefined) {
  const [result, setResult] = useState<{ source: typeof load; data?: T; failed?: boolean }>();
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    void load(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ source: load, data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ source: load, failed: true });
    });
    return () => controller.abort();
  }, [load]);

  const current = result?.source === load ? result : undefined;
  return { data: current?.data, failed: current?.failed, loading: Boolean(load && !current) };
}

export function useStudentProjects(page = 0, search = '', status = '', size = 20, innovationLineCode?: string) {
  const userId = useAuthStore((state) => state.session?.user.id);
  const load = useMemo(() => userId
    ? (signal: AbortSignal) => container.projects.search.execute({ page, size, innovationLineCode, sort: 'updatedAt,desc', search: search.trim() || undefined, status: status || undefined }, signal)
    : undefined, [page, search, status, size, innovationLineCode, userId]);
  return useStudentResource(load);
}
