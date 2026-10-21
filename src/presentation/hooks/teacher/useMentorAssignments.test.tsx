import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ list: vi.fn(), respond: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({
  container: { mentors: { listAssignments: { execute: fns.list }, respondAssignment: { execute: fns.respond } } },
}));

import { ApiClientError } from '@shared/errors';
import { useMentorAssignments } from './useMentorAssignments';

const assignment = (id: string, status: string) => ({ id, projectId: `p-${id}`, projectName: `Proyecto ${id}`, mentorId: 'm1', assignedBy: 'a1', status, assignedAt: '2026-10-20T10:00:00Z', respondedAt: null });

beforeEach(() => {
  vi.clearAllMocks();
  fns.list.mockResolvedValue([assignment('a', 'PENDING'), assignment('b', 'ACCEPTED')]);
});

describe('useMentorAssignments', () => {
  it('carga las asignaciones y separa las pendientes', async () => {
    const { result } = renderHook(() => useMentorAssignments());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.assignments).toHaveLength(2);
    expect(result.current.pending.map((a) => a.id)).toEqual(['a']);
  });

  it('acepta una asignación y actualiza su estado sin recargar', async () => {
    fns.respond.mockResolvedValue({ ...assignment('a', 'ACCEPTED'), respondedAt: '2026-10-20T11:00:00Z' });
    const { result } = renderHook(() => useMentorAssignments());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let message = '';
    await act(async () => { message = await result.current.respond('p-a', true); });
    expect(fns.respond).toHaveBeenCalledWith('p-a', true);
    expect(result.current.pending).toHaveLength(0);
    expect(message).toBe('Aceptaste la asesoría de Proyecto a.');
  });

  it('rechaza una asignación', async () => {
    fns.respond.mockResolvedValue({ ...assignment('a', 'REJECTED') });
    const { result } = renderHook(() => useMentorAssignments());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let message = '';
    await act(async () => { message = await result.current.respond('p-a', false); });
    expect(message).toBe('Rechazaste la asesoría de Proyecto a.');
  });

  it('muestra el mensaje del backend si la asignación ya fue respondida', async () => {
    fns.respond.mockRejectedValue(new ApiClientError('La asignación ya fue respondida', 409, 'MENTOR_ASSIGNMENT_ALREADY_ANSWERED'));
    const { result } = renderHook(() => useMentorAssignments());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(act(async () => { await result.current.respond('p-a', true); })).rejects.toThrow('La asignación ya fue respondida');
  });

  it('informa el error de carga', async () => {
    fns.list.mockRejectedValue(new ApiClientError('Sin acceso', 403));
    const { result } = renderHook(() => useMentorAssignments());
    await waitFor(() => expect(result.current.error).toBe('Sin acceso'));
  });
});
