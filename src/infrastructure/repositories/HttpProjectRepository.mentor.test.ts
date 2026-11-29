import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpProjectRepository } from './HttpProjectRepository';
import { path, stubFetch, stubFetchError } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok' }));
afterEach(() => { vi.unstubAllGlobals(); });

const repo = () => new HttpProjectRepository();

describe('HttpProjectRepository: feedback del mentor', () => {
  it('lee la mentoría con editedAt, stageId y adjuntos', async () => {
    stubFetch({ projectId: 'p1', projectName: 'Riego', status: 'APPROVED', mentors: [], stages: [], updatedAt: null,
      feedback: [{ id: 'f1', authorId: 'u1', content: 'Hola', kind: 'MENTOR_FEEDBACK', createdAt: '2026-10-20T10:00:00Z', editedAt: '2026-10-20T11:00:00Z', stageId: 's1', attachments: [{ id: 'd1', fileName: 'a.pdf' }] }] });
    const data = await repo().getProjectMentoring('p1');
    expect(data.feedback[0].editedAt).toBe('2026-10-20T11:00:00Z');
    expect(data.feedback[0].stageId).toBe('s1');
    expect(data.feedback[0].attachments).toHaveLength(1);
  });

  it('edita el feedback propio con PATCH', async () => {
    const calls = stubFetch({ id: 'f1' });
    await repo().editMentorFeedback('p1', 'f1', 'Texto corregido');
    expect(path(calls[0])).toBe('/v1/projects/p1/mentoring/feedback/f1');
    expect(calls[0].method).toBe('PATCH');
    expect(JSON.parse(String(calls[0].body))).toEqual({ content: 'Texto corregido' });
  });

  it('elimina el feedback con DELETE y acepta 204', async () => {
    const calls = stubFetch(null, 204);
    await expect(repo().deleteMentorFeedback('p1', 'f1')).resolves.toBeUndefined();
    expect(path(calls[0])).toBe('/v1/projects/p1/mentoring/feedback/f1');
    expect(calls[0].method).toBe('DELETE');
  });

  it('envía feedback por hito como JSON cuando no hay archivos', async () => {
    const calls = stubFetch({ id: 'f2' });
    await repo().addStageFeedback('p1', 's1', { content: 'Revisar costos' });
    expect(path(calls[0])).toBe('/v1/projects/p1/stages/s1/feedback');
    expect(calls[0].method).toBe('POST');
    expect(JSON.parse(String(calls[0].body))).toEqual({ content: 'Revisar costos' });
  });

  it('envía feedback por hito como multipart con content y files', async () => {
    const calls = stubFetch({ id: 'f3' });
    const a = new File(['1'], 'a.pdf', { type: 'application/pdf' });
    const b = new File(['2'], 'b.png', { type: 'image/png' });
    await repo().addStageFeedback('p1', 's1', { content: 'Mira los adjuntos', files: [a, b] });
    const form = calls[0].body as FormData;
    expect(form).toBeInstanceOf(FormData);
    expect(form.get('content')).toBe('Mira los adjuntos');
    expect(form.getAll('files')).toEqual([a, b]);
    expect(calls[0].headers['Content-Type']).toBeUndefined();
    expect(calls[0].headers.Authorization).toBe('Bearer tok');
  });

  it('traduce el error por exceso de archivos', async () => {
    stubFetchError(400, 'MENTOR_FEEDBACK_TOO_MANY_FILES', 'Máximo 5 archivos');
    const files = Array.from({ length: 6 }, (_, i) => new File(['x'], `f${i}.pdf`));
    await expect(repo().addStageFeedback('p1', 's1', { content: 'x', files })).rejects.toMatchObject({ code: 'MENTOR_FEEDBACK_TOO_MANY_FILES' });
  });
});

describe('HttpProjectRepository: asignar mentor', () => {
  it('envía mentorId y devuelve la asignación pendiente', async () => {
    const calls = stubFetch({ id: 'a1', projectId: 'p1', projectName: 'Riego', mentorId: 'm1', assignedBy: 'u1', status: 'PENDING', assignedAt: '2026-10-20T10:00:00Z', respondedAt: null });
    const result = await repo().assignProjectMentor('p1', 'm1');
    expect(path(calls[0])).toBe('/v1/projects/p1/mentor');
    expect(calls[0].method).toBe('PUT');
    expect(JSON.parse(String(calls[0].body))).toEqual({ mentorId: 'm1' });
    expect(result.status).toBe('PENDING');
  });
});
