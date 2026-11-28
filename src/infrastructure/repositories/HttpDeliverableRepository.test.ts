import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpDeliverableRepository } from './HttpDeliverableRepository';
import { path, stubFetch, stubFetchError } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok-docente' }));
afterEach(() => { vi.unstubAllGlobals(); });
const repo = () => new HttpDeliverableRepository();

describe('HttpDeliverableRepository', () => {
  it('consulta la página y los filtros de entregables en el servidor', async () => {
    const content = [{ id: 's1', projectId: 'p1', stageName: 'Prototipo', status: 'SUBMITTED', revision: 1 }];
    const calls = stubFetch({ content, page: 1, size: 4, totalElements: 5, totalPages: 2, first: false, last: true });
    const result = await repo().list('p1', undefined, { q: 'proto', status: 'SUBMITTED', page: 1, size: 4 });
    expect(path(calls[0])).toBe('/v1/projects/p1/deliverables/page?q=proto&status=SUBMITTED&page=1&size=4');
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
    expect(result.content).toEqual(content);
    expect(result.totalElements).toBe(5);
  });

  it('consulta una rúbrica', async () => {
    const calls = stubFetch({ id: 'r1', name: 'General', description: 'x', criteria: [{ id: 'c1', name: 'Claridad', description: '', weightPercent: 50, maxScore: 20, orderIndex: 1 }] });
    const result = await repo().getRubric('r1');
    expect(path(calls[0])).toBe('/v1/rubrics/r1');
    expect(result.criteria[0].maxScore).toBe(20);
  });

  it('evalúa un entregable con rubricId, decisión, comentario y criterios', async () => {
    const calls = stubFetch({ id: 'e1', deliverableId: 's1', totalScore: 17.5, decision: 'APPROVED', criteria: [] }, 201);
    await repo().evaluate('p1', 's1', { rubricId: 'r1', decision: 'APPROVED', generalComment: 'Bien', criteria: [{ criterionId: 'c1', score: 18, comment: 'ok' }] });
    expect(path(calls[0])).toBe('/v1/projects/p1/deliverables/s1/evaluations');
    expect(calls[0].method).toBe('POST');
    expect(JSON.parse(String(calls[0].body))).toEqual({ rubricId: 'r1', decision: 'APPROVED', generalComment: 'Bien', criteria: [{ criterionId: 'c1', score: 18, comment: 'ok' }] });
  });

  it('envía un entregable con el documentId', async () => {
    const calls = stubFetch({ id: 's1', status: 'SUBMITTED' }, 201);
    await repo().submit('p1', 's1', 'd9');
    expect(path(calls[0])).toBe('/v1/projects/p1/deliverables/s1/submit');
    expect(JSON.parse(String(calls[0].body))).toEqual({ documentId: 'd9' });
  });

  it('lista mi historial de evaluaciones con filtros y paginación', async () => {
    const calls = stubFetch({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true });
    await repo().listMyEvaluations({ projectId: 'p1', page: 2, size: 10 });
    expect(path(calls[0])).toBe('/v1/mentors/me/evaluations?projectId=p1&page=2&size=10');
  });

  it('propaga el error de negocio al evaluar', async () => {
    stubFetchError(400, 'DELIVERABLE_NOT_SUBMITTED', 'El entregable no está enviado');
    await expect(repo().evaluate('p1', 's1', { rubricId: 'r1', decision: 'APPROVED', generalComment: 'x', criteria: [] })).rejects.toMatchObject({ code: 'DELIVERABLE_NOT_SUBMITTED' });
  });
});
