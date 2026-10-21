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

  useEffect(() => {
    const controller = new AbortController();
    container.mentors.dashboard.execute(controller.signal)
      .then((d) => { if (!controller.signal.aborted) setDashboard(d); })
      .catch((err) => { if (!controller.signal.aborted) setError(errorText(err, 'No se pudo cargar tu resumen.')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, []);

  return { dashboard, isLoading, error };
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
