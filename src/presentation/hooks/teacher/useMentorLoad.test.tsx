import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ load: vi.fn(), exportFile: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({ container: { reports: { mentorLoad: { execute: fns.load }, export: { execute: fns.exportFile } } } }));

import { useMentorLoad } from './useMentorLoad';

beforeEach(() => {
  vi.clearAllMocks();
  fns.load.mockResolvedValue({ mentorId: 'm1', from: null, to: null, assignedProjects: 2, sessions: 6, feedback: 3, evaluations: 1 });
});

describe('useMentorLoad', () => {
  it('consulta el período y expone las cuatro métricas', async () => {
    const { result } = renderHook(() => useMentorLoad({ from: '2026-10-01', to: '2026-10-31' }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fns.load).toHaveBeenCalledWith({ from: '2026-10-01', to: '2026-10-31' }, expect.anything());
    expect(result.current.load).toMatchObject({ assignedProjects: 2, sessions: 6, feedback: 3, evaluations: 1 });
  });

  it('recarga al cambiar el período', async () => {
    const { result, rerender } = renderHook(({ r }) => useMentorLoad(r), { initialProps: { r: { from: '2026-10-01', to: '2026-10-31' } } });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    rerender({ r: { from: '2026-11-01', to: '2026-11-30' } });
    await waitFor(() => expect(fns.load).toHaveBeenCalledTimes(2));
  });

  it('exporta MENTOR_LOAD en el formato pedido y entrega el nombre del archivo', async () => {
    fns.exportFile.mockResolvedValue({ blob: new Blob(['x']), fileName: 'mi-informe.pdf' });
    URL.createObjectURL = vi.fn(() => 'blob:x'); URL.revokeObjectURL = vi.fn();
    const { result } = renderHook(() => useMentorLoad({ from: '2026-10-01' }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let name = '';
    await act(async () => { name = await result.current.exportReport('PDF'); });
    expect(fns.exportFile).toHaveBeenCalledWith('MENTOR_LOAD', 'PDF', { from: '2026-10-01' });
    expect(name).toBe('mi-informe.pdf');
  });
});
