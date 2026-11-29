import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ list: vi.fn(), send: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({ container: { messages: { list: { execute: fns.list }, send: { execute: fns.send } } } }));

import { ApiClientError } from '@shared/errors';
import { useProjectMessages } from './useProjectMessages';

const msg = (id: string, text = id) => ({ id, projectId: 'p1', authorId: 'u1', authorName: 'Ana', text, createdAt: '2026-10-28T10:00:00Z', attachments: [] });
const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });
const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => { vi.useFakeTimers(); vi.clearAllMocks(); fns.list.mockResolvedValue({ content: [msg('m1'), msg('m2')], nextCursor: 'm2' }); });
afterEach(() => { vi.useRealTimers(); });

describe('useProjectMessages', () => {
  it('no consulta sin proyecto', async () => {
    renderHook(() => useProjectMessages(null));
    await tick(10_000);
    expect(fns.list).not.toHaveBeenCalled();
  });

  it('carga la conversación inicial en orden', async () => {
    const { result } = renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    expect(fns.list).toHaveBeenCalledWith('p1', {}, expect.anything());
    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(result.current.isLoading).toBe(false);
  });

  it('sondea con el último cursor y agrega solo mensajes nuevos sin duplicar', async () => {
    const { result } = renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    fns.list.mockResolvedValue({ content: [msg('m2'), msg('m3')], nextCursor: 'm3' });
    await tick(5000);
    expect(fns.list).toHaveBeenLastCalledWith('p1', { afterId: 'm2' }, expect.anything());
    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'm2', 'm3']);
  });

  it('conserva el cursor cuando no hay mensajes nuevos (nextCursor nulo)', async () => {
    renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    fns.list.mockResolvedValue({ content: [], nextCursor: null });
    await tick(5000);
    await tick(5000);
    expect(fns.list).toHaveBeenLastCalledWith('p1', { afterId: 'm2' }, expect.anything());
  });

  it('agrega el mensaje enviado y conserva el cursor hasta recuperar los mensajes intermedios', async () => {
    const sent = { ...msg('m3', 'nuevo'), createdAt: '2026-10-28T10:02:00Z' };
    fns.send.mockResolvedValue(sent);
    const { result } = renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    await act(async () => { await result.current.send('nuevo'); });
    expect(fns.send).toHaveBeenCalledWith('p1', 'nuevo', undefined);
    expect(result.current.messages.map((m) => m.id)).toEqual(['m1', 'm2', 'm3']);
    fns.list.mockResolvedValue({ content: [{ ...msg('intermedio'), createdAt: '2026-10-28T10:01:00Z' }, sent], nextCursor: 'm3' });
    await tick(5000);
    expect(fns.list).toHaveBeenLastCalledWith('p1', { afterId: 'm2' }, expect.anything());
    expect(result.current.messages.map((message) => message.id)).toEqual(['m1', 'm2', 'intermedio', 'm3']);
    fns.list.mockResolvedValue({ content: [], nextCursor: null });
    await tick(5000);
    expect(fns.list).toHaveBeenLastCalledWith('p1', { afterId: 'm3' }, expect.anything());
  });

  it('lanza el mensaje del backend si el envío falla', async () => {
    fns.send.mockRejectedValue(new ApiClientError('No tienes acceso a este chat', 403));
    const { result } = renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    await expect(act(async () => { await result.current.send('hola'); })).rejects.toThrow('No tienes acceso a este chat');
  });

  it('deja de sondear al desmontar', async () => {
    const { unmount } = renderHook(() => useProjectMessages('p1', { pollMs: 5000 }));
    await flush();
    const calls = fns.list.mock.calls.length;
    unmount();
    await tick(20_000);
    expect(fns.list.mock.calls.length).toBe(calls);
  });
});
