import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import type { AdminProjectSummary } from '@domain';

// Proyectos reales en los que participa el usuario (como integrante o mentor).
export function useMyProjects() {
  const userId = useAuthStore((state) => state.session?.user.id ?? null);
  const [projects, setProjects] = useState<AdminProjectSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();
    container.projects.search.execute({ memberId: userId, size: 20 }, controller.signal)
      .then((page) => { if (!controller.signal.aborted) setProjects(page.content); })
      .catch(() => { if (!controller.signal.aborted) setProjects([]); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [userId]);

  return { projects, isLoading };
}
