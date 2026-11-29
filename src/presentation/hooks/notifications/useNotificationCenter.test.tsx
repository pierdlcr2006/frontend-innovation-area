import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppNotification } from '@domain';

const fns = vi.hoisted(() => ({
  accept: vi.fn(async () => ({ id: 't1', name: 'Equipo Robótica' })),
  reject: vi.fn(async () => ({ id: 't1', name: 'Equipo Robótica' })),
  getById: vi.fn(async () => ({ name: 'Equipo Viejo', invitations: [{ id: 'inv-legacy', invitedUserId: 'u1', status: 'PENDING' }] })),
  markRead: vi.fn(async () => undefined),
}));

vi.mock('@infrastructure/di/container', () => {
  const empty = { content: [], hasNext: false, totalElements: 0, unreadCount: 0 };
  return {
    container: {
      notifications: {
        list: { execute: vi.fn(async () => empty) },
        history: { execute: vi.fn(async () => empty) },
        preferences: { execute: vi.fn(async () => []) },
        markRead: { execute: fns.markRead },
        markAllRead: { execute: vi.fn(async () => 0) },
        archive: { execute: vi.fn(async () => undefined) },
        setPreference: { execute: vi.fn(async () => undefined) },
      },
      teams: {
        getById: { execute: fns.getById },
        acceptInvitation: { execute: fns.accept },
        rejectInvitation: { execute: fns.reject },
      },
    },
  };
});

import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useNotificationCenter } from './useNotificationCenter';

const base: AppNotification = {
  id: 'n1', eventType: 'TEAM_INVITATION', title: 'Invitación', body: 'Te invitaron', read: false, archived: false,
  referenceType: 'TEAM_INVITATION', referenceId: 'inv1', createdAt: '2026-10-20T10:00:00Z',
} as AppNotification;

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ session: { user: { id: 'u1' } } as never });
});

describe('useNotificationCenter.respondInvitation', () => {
  it('acepta usando directamente el id de la invitación del aviso', async () => {
    const { result } = renderHook(() => useNotificationCenter());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let message = '';
    await act(async () => { message = await result.current.respondInvitation(base, true); });
    expect(fns.accept).toHaveBeenCalledWith('inv1');
    expect(fns.getById).not.toHaveBeenCalled();
    expect(message).toBe('Te uniste al equipo Equipo Robótica.');
    expect(fns.markRead).toHaveBeenCalledWith('n1');
  });

  it('rechaza usando el id de la invitación', async () => {
    const { result } = renderHook(() => useNotificationCenter());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let message = '';
    await act(async () => { message = await result.current.respondInvitation(base, false); });
    expect(fns.reject).toHaveBeenCalledWith('inv1');
    expect(message).toBe('Rechazaste la invitación a Equipo Robótica.');
  });

  it('mantiene compatibilidad con avisos antiguos que referencian el equipo', async () => {
    const { result } = renderHook(() => useNotificationCenter());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => { await result.current.respondInvitation({ ...base, referenceType: 'TEAM', referenceId: 'team-1' }, true); });
    expect(fns.getById).toHaveBeenCalledWith('team-1');
    expect(fns.accept).toHaveBeenCalledWith('inv-legacy');
  });

  it('falla con un mensaje claro si el aviso no trae referencia', async () => {
    const { result } = renderHook(() => useNotificationCenter());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(act(async () => { await result.current.respondInvitation({ ...base, referenceId: null }, true); })).rejects.toThrow();
  });
});
