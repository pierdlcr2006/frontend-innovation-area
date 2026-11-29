import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ list: vi.fn(), rubric: vi.fn(), evaluate: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({
  container: { deliverables: { list: { execute: fns.list }, getRubric: { execute: fns.rubric }, evaluate: { execute: fns.evaluate } } },
}));

import { ApiClientError } from '@shared/errors';
import { useProjectDeliverables } from './useProjectDeliverables';

const item = (id: string, status: string) => ({ id, projectId: 'p1', stageName: `Hito ${id}`, status, revision: 1, rubricId: 'r1', latestEvaluation: null });
const payload = { rubricId: 'r1', decision: 'APPROVED' as const, generalComment: 'Bien', criteria: [{ criterionId: 'c1', score: 10 }] };
const resultPage = (...content: ReturnType<typeof item>[]) => ({ content, page: 0, size: 4, totalElements: content.length, totalPages: 1, first: true, last: true });

beforeEach(() => { vi.clearAllMocks(); fns.list.mockResolvedValue(resultPage(item('s1', 'SUBMITTED'), item('s2', 'PENDING'))); });

describe('useProjectDeliverables', () => {
  it('no carga nada sin proyecto', () => {
    const { result } = renderHook(() => useProjectDeliverables(null));
    expect(result.current.deliverables).toEqual([]);
    expect(fns.list).not.toHaveBeenCalled();
  });

  it('envía los filtros y muestra los resultados del servidor', async () => {
    const filters = { q: 'hito', status: 'PENDING' as const, page: 0, size: 4, containing: undefined };
    fns.list.mockResolvedValue(resultPage(item('s2', 'PENDING')));
    const { result } = renderHook(() => useProjectDeliverables('p1', filters));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fns.list).toHaveBeenCalledWith('p1', expect.any(AbortSignal), filters);
    expect(result.current.deliverables.map((d) => d.id)).toEqual(['s2']);
  });

  it('evalúa y recarga la lista para reflejar el nuevo estado', async () => {
    fns.evaluate.mockResolvedValue({ id: 'e1' });
    const { result } = renderHook(() => useProjectDeliverables('p1'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    fns.list.mockResolvedValue(resultPage(item('s1', 'APPROVED'), item('s2', 'PENDING')));
    await act(async () => { await result.current.evaluate('s1', payload); });
    expect(fns.evaluate).toHaveBeenCalledWith('p1', 's1', payload);
    expect(result.current.deliverables[0].status).toBe('APPROVED');
  });

  it('lanza el mensaje del backend si la evaluación falla', async () => {
    fns.evaluate.mockRejectedValue(new ApiClientError('El entregable ya fue evaluado', 409));
    const { result } = renderHook(() => useProjectDeliverables('p1'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(act(async () => { await result.current.evaluate('s1', payload); })).rejects.toThrow('El entregable ya fue evaluado');
  });

  it('expone el error de carga', async () => {
    fns.list.mockRejectedValue(new ApiClientError('Sin acceso al proyecto', 403));
    const { result } = renderHook(() => useProjectDeliverables('p1'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Sin acceso al proyecto');
  });
});
