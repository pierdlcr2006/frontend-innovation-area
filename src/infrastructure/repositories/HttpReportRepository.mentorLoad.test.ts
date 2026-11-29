import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpReportRepository } from './HttpReportRepository';
import { path, stubFetch } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok-docente' }));
afterEach(() => { vi.unstubAllGlobals(); });

describe('HttpReportRepository: carga del mentor', () => {
  it('consulta MENTOR_LOAD con el período y sin mentorId (lo toma el backend del token)', async () => {
    const calls = stubFetch({ mentorId: 'm1', from: '2026-10-01', to: '2026-10-31', assignedProjects: 2, sessions: 6, feedback: 3, evaluations: 1 });
    const result = await new HttpReportRepository().mentorLoad({ from: '2026-10-01', to: '2026-10-31' });
    expect(path(calls[0])).toBe('/v1/reports/MENTOR_LOAD?from=2026-10-01&to=2026-10-31');
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
    expect(result).toMatchObject({ assignedProjects: 2, sessions: 6, feedback: 3, evaluations: 1 });
  });

  it('sin fechas consulta todo el historial', async () => {
    const calls = stubFetch({ mentorId: 'm1', from: null, to: null, assignedProjects: 0, sessions: 0, feedback: 0, evaluations: 0 });
    await new HttpReportRepository().mentorLoad({});
    expect(path(calls[0])).toBe('/v1/reports/MENTOR_LOAD');
  });
});
