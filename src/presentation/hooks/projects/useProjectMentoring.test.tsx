import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectMentoring } from '@domain';

const fns = vi.hoisted(() => ({
  mentoring: vi.fn(),
  addFeedback: vi.fn(),
  editFeedback: vi.fn(),
  deleteFeedback: vi.fn(),
  addStageFeedback: vi.fn(),
  completeStage: vi.fn(),
}));

vi.mock('@infrastructure/di/container', () => ({
  container: {
    projects: {
      mentoring: { execute: fns.mentoring },
      addMentorFeedback: { execute: fns.addFeedback },
      editMentorFeedback: { execute: fns.editFeedback },
      deleteMentorFeedback: { execute: fns.deleteFeedback },
      addStageFeedback: { execute: fns.addStageFeedback },
      completeStage: { execute: fns.completeStage },
    },
  },
}));

import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useProjectMentoring } from './useProjectMentoring';

const project = (): ProjectMentoring => ({
  projectId: 'p1', projectName: 'Riego', status: 'APPROVED',
  mentors: [{ id: 'm1', userId: 'u-docente', role: 'MENTOR', active: true, joinedAt: '2026-10-18T00:00:00Z' }],
  stages: [{ id: 's1', name: 'Diseño', completed: false, orderIndex: 1 }],
  feedback: [{ id: 'f1', authorId: 'u-docente', content: 'Buen avance', kind: 'MENTOR_FEEDBACK', createdAt: '2026-10-19T10:00:00Z' }],
});

beforeEach(() => {
  vi.clearAllMocks();
  fns.mentoring.mockImplementation(async () => project());
  useAuthStore.setState({ session: { user: { id: 'u-docente' } } as never });
});

async function ready() {
  const hook = renderHook(() => useProjectMentoring('p1'));
  await waitFor(() => expect(hook.result.current.data).not.toBeNull());
  return hook;
}

describe('useProjectMentoring (docente)', () => {
  it('reconoce al mentor activo y ubica su feedback', async () => {
    const { result } = await ready();
    expect(result.current.isMentor).toBe(true);
    expect(result.current.userId).toBe('u-docente');
  });

  it('agrega feedback general sin hito', async () => {
    fns.addFeedback.mockResolvedValue({ id: 'f2', authorId: 'u-docente', content: 'Nuevo', kind: 'MENTOR_FEEDBACK', createdAt: '2026-10-20T10:00:00Z' });
    const { result } = await ready();
    await act(async () => { await result.current.addFeedback('Nuevo'); });
    expect(fns.addFeedback).toHaveBeenCalledWith('p1', 'Nuevo');
    expect(fns.addStageFeedback).not.toHaveBeenCalled();
    expect(result.current.data?.feedback.map((f) => f.id)).toEqual(['f1', 'f2']);
  });

  it('agrega feedback por hito con archivos', async () => {
    const file = new File(['x'], 'a.pdf', { type: 'application/pdf' });
    fns.addStageFeedback.mockResolvedValue({ id: 'f3', authorId: 'u-docente', content: 'Hito', kind: 'MENTOR_FEEDBACK', createdAt: '2026-10-20T10:00:00Z', stageId: 's1', attachments: [] });
    const { result } = await ready();
    await act(async () => { await result.current.addFeedback('Hito', { stageId: 's1', files: [file] }); });
    expect(fns.addStageFeedback).toHaveBeenCalledWith('p1', 's1', { content: 'Hito', files: [file] });
    expect(fns.addFeedback).not.toHaveBeenCalled();
  });

  it('edita su feedback y actualiza la lista sin recargar', async () => {
    fns.editFeedback.mockResolvedValue({ id: 'f1', authorId: 'u-docente', content: 'Corregido', kind: 'MENTOR_FEEDBACK', createdAt: '2026-10-19T10:00:00Z', editedAt: '2026-10-20T09:00:00Z' });
    const { result } = await ready();
    await act(async () => { await result.current.editFeedback('f1', 'Corregido'); });
    expect(fns.editFeedback).toHaveBeenCalledWith('p1', 'f1', 'Corregido');
    expect(result.current.data?.feedback[0]).toMatchObject({ content: 'Corregido', editedAt: '2026-10-20T09:00:00Z' });
  });

  it('elimina su feedback y lo quita de la lista', async () => {
    fns.deleteFeedback.mockResolvedValue(undefined);
    const { result } = await ready();
    await act(async () => { await result.current.deleteFeedback('f1'); });
    expect(fns.deleteFeedback).toHaveBeenCalledWith('p1', 'f1');
    expect(result.current.data?.feedback).toHaveLength(0);
  });

  it('convierte el error del backend en un mensaje al completar un hito sin permiso', async () => {
    const { ApiClientError } = await import('@shared/errors');
    fns.completeStage.mockRejectedValue(new ApiClientError('Acceso denegado', 403));
    const { result } = await ready();
    await expect(act(async () => { await result.current.completeStage('s1'); })).rejects.toThrow();
  });
});
