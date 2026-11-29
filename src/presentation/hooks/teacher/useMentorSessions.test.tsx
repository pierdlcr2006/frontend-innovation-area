import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fns = vi.hoisted(() => ({ list: vi.fn(), schedule: vi.fn(), update: vi.fn(), upload: vi.fn() }));
vi.mock('@infrastructure/di/container', () => ({
  container: { mentors: {
    listMySessions: { execute: fns.list }, scheduleSession: { execute: fns.schedule },
    updateSession: { execute: fns.update }, uploadMinutes: { execute: fns.upload },
  } },
}));

import { ApiClientError } from '@shared/errors';
import { useMentorSessions } from './useMentorSessions';

const session = (id: string, startsAt: string, status = 'SCHEDULED') => ({
  id, projectId: 'p1', mentorId: 'm1', startsAt, endsAt: startsAt, durationMinutes: 60, modality: 'ONLINE', meetingUrl: 'u',
  agenda: 'A', status, attendeeIds: [], createdAt: startsAt, updatedAt: startsAt,
});

beforeEach(() => {
  vi.clearAllMocks();
  fns.list.mockResolvedValue([session('s2', '2026-11-05T15:00:00Z'), session('s1', '2026-11-02T15:00:00Z')]);
});

describe('useMentorSessions', () => {
  it('carga mis sesiones del rango y las ordena por fecha', async () => {
    const { result } = renderHook(() => useMentorSessions({ from: '2026-11-01T00:00:00Z', to: '2026-12-01T00:00:00Z' }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fns.list).toHaveBeenCalledWith({ from: '2026-11-01T00:00:00Z', to: '2026-12-01T00:00:00Z' }, expect.anything());
    expect(result.current.sessions.map((s) => s.id)).toEqual(['s1', 's2']);
  });

  it('agenda una sesión y la agrega en orden', async () => {
    fns.schedule.mockResolvedValue(session('s3', '2026-11-03T15:00:00Z'));
    const { result } = renderHook(() => useMentorSessions({}));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => { await result.current.schedule('p1', { startsAt: '2026-11-03T15:00:00Z', durationMinutes: 60, modality: 'ONLINE', meetingUrl: 'u', agenda: 'A' }); });
    expect(result.current.sessions.map((s) => s.id)).toEqual(['s1', 's3', 's2']);
  });

  it('muestra el mensaje del backend cuando la sesión se cruza con otra', async () => {
    fns.schedule.mockRejectedValue(new ApiClientError('Ya tienes una sesión en ese horario', 409, 'MENTOR_SESSION_OVERLAP'));
    const { result } = renderHook(() => useMentorSessions({}));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(act(async () => { await result.current.schedule('p1', { startsAt: 'x', durationMinutes: 30, modality: 'ONLINE', agenda: 'A' }); }))
      .rejects.toThrow('Ya tienes una sesión en ese horario');
  });

  it('cierra la sesión con acta y reemplaza el registro', async () => {
    fns.update.mockResolvedValue({ ...session('s1', '2026-11-02T15:00:00Z', 'DONE'), minutesText: 'Acta' });
    const { result } = renderHook(() => useMentorSessions({}));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => { await result.current.update('p1', 's1', { status: 'DONE', minutesText: 'Acta' }); });
    expect(fns.update).toHaveBeenCalledWith('p1', 's1', { status: 'DONE', minutesText: 'Acta' });
    expect(result.current.sessions.find((s) => s.id === 's1')).toMatchObject({ status: 'DONE', minutesText: 'Acta' });
  });

  it('sube el acta adjunta y actualiza la sesión', async () => {
    const file = new File(['x'], 'acta.pdf');
    fns.upload.mockResolvedValue({ ...session('s1', '2026-11-02T15:00:00Z'), minutesDocumentId: 'd1' });
    const { result } = renderHook(() => useMentorSessions({}));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => { await result.current.uploadMinutes('p1', 's1', file); });
    expect(fns.upload).toHaveBeenCalledWith('p1', 's1', file);
    expect(result.current.sessions.find((s) => s.id === 's1')?.minutesDocumentId).toBe('d1');
  });
});
