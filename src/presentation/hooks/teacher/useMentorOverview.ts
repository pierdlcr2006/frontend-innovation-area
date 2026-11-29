import { useEffect, useRef, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorDashboard, MentorProjectOverview } from '@domain';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Dashboard del docente (GET /mentors/me/dashboard).
export function useMentorDashboard() {
  const [dashboard, setDashboard] = useState<MentorDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    container.mentors.dashboard.execute(controller.signal)
      .then((d) => { if (!controller.signal.aborted) setDashboard(d); })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudo cargar tu resumen.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  const reload = () => {
    setError(null);
    setIsLoading(true);
    setAttempt((current) => current + 1);
  };

  return { dashboard, isLoading, error, reload };
}

export function useMentorDashboardCover(projectId?: string, enabled = true) {
  const [cover, setCover] = useState<{ projectId?: string; url: string } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let url: string | undefined;
    container.mentors.dashboardCover.execute(projectId, controller.signal)
      .then((image) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(image);
        setCover({ projectId, url });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCover(null);
      });

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [enabled, projectId]);

  return enabled && cover && cover.projectId === projectId ? cover.url : undefined;
}

export function useMentorProjectCover(projectId: string) {
  const coverRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(() => typeof IntersectionObserver === 'undefined');
  const cover = useMentorDashboardCover(projectId, shouldLoad);

  useEffect(() => {
    const element = coverRef.current;
    if (!element || shouldLoad) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setShouldLoad(true);
    }, { rootMargin: '200px' });
    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return { cover, coverRef };
}

// Proyectos con mentoría activa del docente (GET /mentors/me/projects).
export function useMentorProjects() {
  const [projects, setProjects] = useState<MentorProjectOverview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    container.mentors.listProjects.execute(controller.signal)
      .then((list) => { if (!controller.signal.aborted) setProjects(list ?? []); })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudieron cargar tus proyectos.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, []);

  return { projects, isLoading, error };
}
