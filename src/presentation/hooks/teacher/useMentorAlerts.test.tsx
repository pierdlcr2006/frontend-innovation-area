import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ alerts: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({ container: { mentors: { listAlerts: { execute: fns.alerts } } } }));

import { ApiClientError } from '@shared/errors';
import { useMentorAlerts } from './useMentorAlerts';

beforeEach(() => vi.clearAllMocks());

describe('useMentorAlerts', () => {
  it('conserva el orden de gravedad que entrega el backend', async () => {
    fns.alerts.mockResolvedValue([{ projectId: 'a', severity: 'HIGH' }, { projectId: 'b', severity: 'LOW' }]);
    const { result } = renderHook(() => useMentorAlerts());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.alerts.map((a) => a.projectId)).toEqual(['a', 'b']);
  });

  it('expone el mensaje del backend si falla', async () => {
    fns.alerts.mockRejectedValue(new ApiClientError('Acceso denegado', 403));
    const { result } = renderHook(() => useMentorAlerts());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Acceso denegado');
  });
});
