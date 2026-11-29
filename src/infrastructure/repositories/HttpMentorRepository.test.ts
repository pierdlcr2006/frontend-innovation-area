import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpMentorRepository } from './HttpMentorRepository';
import { path, stubFetch, stubFetchError } from '../../test/fetchMock';

vi.mock('./session', () => ({ getAccessToken: () => 'tok-docente' }));

afterEach(() => { vi.unstubAllGlobals(); });

const repo = () => new HttpMentorRepository();

describe('HttpMentorRepository: asignaciones', () => {
  it('lista mis asignaciones con el token del docente', async () => {
    const calls = stubFetch([{ id: 'a1', projectId: 'p1', projectName: 'Riego', mentorId: 'm1', assignedBy: 'u1', status: 'PENDING', assignedAt: '2026-10-20T10:00:00Z', respondedAt: null }]);
    const result = await repo().listAssignments();
    expect(path(calls[0])).toBe('/v1/mentors/me/assignments');
    expect(calls[0].method).toBe('GET');
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
    expect(result[0].status).toBe('PENDING');
  });

  it('acepta y rechaza una asignación sin body', async () => {
    const calls = stubFetch({ id: 'a1', status: 'ACCEPTED' });
    await repo().respondAssignment('p1', true);
    await repo().respondAssignment('p1', false);
    expect(path(calls[0])).toBe('/v1/projects/p1/mentor/accept');
    expect(path(calls[1])).toBe('/v1/projects/p1/mentor/reject');
    expect(calls[0].method).toBe('POST');
    expect(calls[0].body).toBeUndefined();
  });

  it('propaga el error de negocio del backend', async () => {
    stubFetchError(409, 'MENTOR_ASSIGNMENT_ALREADY_ANSWERED', 'La asignación ya fue respondida');
    await expect(repo().respondAssignment('p1', true)).rejects.toMatchObject({ status: 409, code: 'MENTOR_ASSIGNMENT_ALREADY_ANSWERED' });
  });
});

describe('HttpMentorRepository: proyectos y dashboard', () => {
  it('lista mis proyectos asesorados', async () => {
    const calls = stubFetch([{ projectId: 'p1', projectName: 'Riego', status: 'APPROVED', completedPercentage: 50, totalStages: 4, completedStages: 2, overdueStages: 1, upcomingStages: 1, nextDueDate: '2026-11-01', lastFeedback: 'Bien', lastFeedbackAt: null, teamId: 't1', teamName: 'Equipo', updatedAt: null }]);
    const result = await repo().listProjects();
    expect(path(calls[0])).toBe('/v1/mentors/me/projects');
    expect(result[0].completedPercentage).toBe(50);
  });

  it('pide el dashboard del docente', async () => {
    const calls = stubFetch({
      activeProjects: 2, upcomingDeliveries: [], alerts: [], upcomingSessions: 1,
      pendingEvaluations: null, unavailableMetrics: ['pendingEvaluations'], work: { upcomingMilestones: [] },
    });
    const dash = await repo().getDashboard();
    expect(path(calls[0])).toBe('/v1/mentors/me/dashboard');
    expect(dash.pendingEvaluations).toBeNull();
    expect(dash.unavailableMetrics).toContain('pendingEvaluations');
    expect(dash.work).toMatchObject({ nextSession: null, pendingEvaluation: null, upcomingMilestones: [] });
  });

  it('descarga la portada local con autenticación y acepta solo JPEG', async () => {
    const fetchImage = vi.fn(async () => new Response(new Uint8Array([255, 216, 255, 217]), {
      headers: { 'Content-Type': 'image/jpeg' },
    }));
    vi.stubGlobal('fetch', fetchImage);
    const projectId = '54ae3c23-a602-4247-8e43-9964d9ea5bd1';
    await expect(repo().getDashboardCover(projectId)).resolves.toMatchObject({ type: 'image/jpeg' });
    await expect(repo().getDashboardCover()).resolves.toMatchObject({ type: 'image/jpeg' });
    expect(fetchImage).toHaveBeenNthCalledWith(1, `/api/v1/mentors/me/dashboard/projects/${projectId}/cover`,
      expect.objectContaining({ headers: { Accept: 'image/jpeg', Authorization: 'Bearer tok-docente' } }));
    expect(fetchImage).toHaveBeenNthCalledWith(2, '/api/v1/mentors/me/dashboard/cover', expect.anything());
    await expect(repo().getDashboardCover('../otro-proyecto')).rejects.toThrow();
    expect(fetchImage).toHaveBeenCalledTimes(2);
  });
});

describe('HttpMentorRepository: sesiones de asesoría', () => {
  it('agenda una sesión con los campos exactos del contrato', async () => {
    const calls = stubFetch({ id: 's1' });
    await repo().scheduleSession('p1', { startsAt: '2026-11-02T15:00:00Z', durationMinutes: 60, modality: 'ONLINE', meetingUrl: 'https://meet.test/x', agenda: 'Revisar avance' });
    expect(path(calls[0])).toBe('/v1/projects/p1/sessions');
    expect(calls[0].method).toBe('POST');
    expect(JSON.parse(String(calls[0].body))).toEqual({ startsAt: '2026-11-02T15:00:00Z', durationMinutes: 60, modality: 'ONLINE', meetingUrl: 'https://meet.test/x', agenda: 'Revisar avance' });
  });

  it('lista las sesiones de un proyecto y las mías con rango', async () => {
    const calls = stubFetch([]);
    await repo().listProjectSessions('p1');
    await repo().listMySessions({ from: '2026-11-01T00:00:00Z', to: '2026-12-01T00:00:00Z' });
    expect(path(calls[0])).toBe('/v1/projects/p1/sessions');
    expect(path(calls[1])).toBe('/v1/mentors/me/sessions?from=2026-11-01T00%3A00%3A00Z&to=2026-12-01T00%3A00%3A00Z');
  });

  it('actualiza con PATCH enviando solo lo cambiado (acta y estado)', async () => {
    const calls = stubFetch({ id: 's1' });
    await repo().updateSession('p1', 's1', { status: 'DONE', minutesText: 'Se definió el plan', agreements: 'Entregar el lunes', attendeeIds: ['u1'] });
    expect(path(calls[0])).toBe('/v1/projects/p1/sessions/s1');
    expect(calls[0].method).toBe('PATCH');
    expect(JSON.parse(String(calls[0].body))).toEqual({ status: 'DONE', minutesText: 'Se definió el plan', agreements: 'Entregar el lunes', attendeeIds: ['u1'] });
  });

  it('sube el acta adjunta como multipart sin forzar Content-Type', async () => {
    const calls = stubFetch({ id: 's1' });
    const file = new File(['pdf'], 'acta.pdf', { type: 'application/pdf' });
    await repo().uploadMinutesFile('p1', 's1', file);
    expect(path(calls[0])).toBe('/v1/projects/p1/sessions/s1/minutes-file');
    expect(calls[0].method).toBe('POST');
    expect(calls[0].body).toBeInstanceOf(FormData);
    expect((calls[0].body as FormData).get('file')).toBe(file);
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
    expect(calls[0].headers['Content-Type']).toBeUndefined();
  });

  it('muestra el error de sesiones que se cruzan', async () => {
    stubFetchError(409, 'MENTOR_SESSION_OVERLAP', 'Ya tienes una sesión en ese horario');
    await expect(repo().scheduleSession('p1', { startsAt: 'x', durationMinutes: 30, modality: 'ONLINE', meetingUrl: 'u', agenda: 'a' }))
      .rejects.toMatchObject({ code: 'MENTOR_SESSION_OVERLAP', message: 'Ya tienes una sesión en ese horario' });
  });
});

describe('HttpMentorRepository: alertas', () => {
  it('lista mis alertas de seguimiento', async () => {
    const calls = stubFetch([{ projectId: 'p1', projectName: 'Riego', type: 'NO_PROGRESS', severity: 'MEDIUM', days: 10, message: 'Sin avances' }]);
    const result = await repo().listAlerts();
    expect(path(calls[0])).toBe('/v1/mentors/me/alerts');
    expect(calls[0].headers.Authorization).toBe('Bearer tok-docente');
    expect(result[0]).toMatchObject({ type: 'NO_PROGRESS', severity: 'MEDIUM', days: 10 });
  });
});
