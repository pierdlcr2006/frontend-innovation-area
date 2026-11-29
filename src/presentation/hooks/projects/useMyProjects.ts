import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import type { AdminProjectSummary } from '@domain';

// Proyectos reales en los que participa el usuario (como integrante o mentor).
export function useMyProjects(allPages = false) {
  const userId = useAuthStore((state) => state.session?.user.id ?? null);
  const [projects, setProjects] = useState<AdminProjectSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();
    setIsLoading(true);
    setError(false);
    const load = async () => {
      const first = await container.projects.search.execute({ memberId: userId, size: 20 }, controller.signal);
      const projects = [...first.content];
      for (let page = 1; allPages && page < first.totalPages && !controller.signal.aborted; page += 1) {
        const next = await container.projects.search.execute({ memberId: userId, size: 20, page }, controller.signal);
        projects.push(...next.content);
      }
      return projects;
    };
    void load()
      .then((projects) => { if (!controller.signal.aborted) setProjects(projects); })
      .catch(() => { if (!controller.signal.aborted) { setProjects([]); setError(true); } })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [userId, allPages]);

  return { projects, isLoading, error };
}
