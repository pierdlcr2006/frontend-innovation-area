import { useEffect, useState } from 'react';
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

export function useMentorDashboardCover(projectId?: string) {
  const [cover, setCover] = useState<{ projectId?: string; url: string } | null>(null);

  useEffect(() => {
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
  }, [projectId]);

  return cover && cover.projectId === projectId ? cover.url : undefined;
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
