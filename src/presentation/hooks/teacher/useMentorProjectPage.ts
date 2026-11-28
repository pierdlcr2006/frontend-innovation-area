import { useEffect, useState } from 'react';
import type { MentorProjectPageQuery } from '@application/dtos';
import type { MentorProjectOverview } from '@domain';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { PageResponse } from '@shared/pagination';

export function useMentorProjectPage({ q, status, page, size }: MentorProjectPageQuery) {
  const key = JSON.stringify([q, status, page, size]);
  const [loaded, setLoaded] = useState<{ key: string; result: PageResponse<MentorProjectOverview> | null; error?: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    container.mentors.listProjectsPage.execute({ q, status, page, size }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setLoaded({ key, result });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoaded({ key, result: null, error: error instanceof ApiClientError ? error.message : 'No se pudieron cargar tus proyectos.' });
        }
      });
    return () => controller.abort();
  }, [key, q, status, page, size]);
  const current = loaded?.key === key ? loaded : null;
  return { result: current?.result ?? null, error: current?.error, isLoading: !current };
}
