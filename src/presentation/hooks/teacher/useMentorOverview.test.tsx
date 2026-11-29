import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ dashboard: vi.fn(), projects: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({
  container: { mentors: { dashboard: { execute: fns.dashboard }, listProjects: { execute: fns.projects } } },
}));

import { ApiClientError } from '@shared/errors';
import { useMentorDashboard, useMentorProjects } from './useMentorOverview';

beforeEach(() => vi.clearAllMocks());

describe('useMentorDashboard', () => {
  it('expone el dashboard y conserva null en las métricas no calculadas', async () => {
    fns.dashboard.mockResolvedValue({ activeProjects: 2, upcomingDeliveries: [], alerts: [], upcomingSessions: null, pendingEvaluations: null, unavailableMetrics: ['pendingEvaluations'] });
    const { result } = renderHook(() => useMentorDashboard());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.dashboard?.activeProjects).toBe(2);
    expect(result.current.dashboard?.pendingEvaluations).toBeNull();
  });

  it('devuelve el mensaje del backend si falla', async () => {
    fns.dashboard.mockRejectedValue(new ApiClientError('Acceso denegado', 403));
    const { result } = renderHook(() => useMentorDashboard());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Acceso denegado');
  });
});

describe('useMentorProjects', () => {
  it('lista los proyectos asesorados', async () => {
    fns.projects.mockResolvedValue([{ projectId: 'p1', projectName: 'EcoLab', status: 'INCUBATION', completedPercentage: 50, totalStages: 2, completedStages: 1, overdueStages: 0, upcomingStages: 1 }]);
    const { result } = renderHook(() => useMentorProjects());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.projects.map((p) => p.projectId)).toEqual(['p1']);
  });

  it('usa un texto genérico si el error no viene del API', async () => {
    fns.projects.mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useMentorProjects());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('No se pudieron cargar tus proyectos.');
  });
});
