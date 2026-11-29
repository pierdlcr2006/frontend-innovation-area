import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notificationMeta, notificationTarget, relativeTime, translateStatusCodes } from './notificationMeta';

describe('translateStatusCodes', () => {
  it('traduce el código interno de estado a su etiqueta en español', () => {
    expect(translateStatusCodes("Tu postulación 'EcoLab' cambió a OBSERVED. Observación: falta el costo."))
      .toBe("Tu postulación 'EcoLab' cambió a observada. Observación: falta el costo.");
    expect(translateStatusCodes('cambió a UNDER_REVIEW')).toBe('cambió a en revisión');
    expect(translateStatusCodes('cambió a PRE_SELECTED')).toBe('cambió a preseleccionada');
  });

  it('deja intactos los textos ya en español y las siglas desconocidas', () => {
    expect(translateStatusCodes('Tu postulación fue aceptada.')).toBe('Tu postulación fue aceptada.');
    expect(translateStatusCodes('Proyecto del CDI aprobado')).toBe('Proyecto del CDI aprobado');
  });
});

describe('notificationMeta', () => {
  it('devuelve etiqueta e icono para los tipos conocidos y un valor general para el resto', () => {
    expect(notificationMeta('MENTOR_ASSIGNED').label).toBe('Asesoría');
    expect(notificationMeta('SESSION_SCHEDULED').label).toBe('Asesoría');
    expect(notificationMeta('PROJECT_DELAY_ALERT').label).toBe('Alertas');
    expect(notificationMeta('APPLICATION_STATUS').label).toBe('Postulaciones');
    expect(notificationMeta('TEAM_INVITATION').label).toBe('Equipos');
    expect(notificationMeta('PROJECT_FEEDBACK').label).toBe('Proyectos');
    expect(notificationMeta('NO_EXISTE').label).toBe('General');
  });
});

describe('notificationTarget', () => {
  it('lleva al administrador a sus listados', () => {
    expect(notificationTarget('APPLICATION', 'a1', 'admin')).toBe('/admin/postulaciones?applicationId=a1');
    expect(notificationTarget('PROJECT', 'p1', 'admin')).toBe('/admin/projects?projectId=p1');
    expect(notificationTarget('TEAM', 't1', 'admin')).toBe('/admin/teams');
  });

  it('lleva al estudiante a sus pantallas', () => {
    expect(notificationTarget('APPLICATION', 'a1', 'participant')).toBe('/postulaciones?applicationId=a1');
    expect(notificationTarget('PROJECT', 'p1', 'participant')).toBe('/notifications/project/p1');
    expect(notificationTarget('PROJECT', null, 'participant')).toBeNull();
    expect(notificationTarget('TEAM', 't1', 'participant')).toBe('/my-teams');
    expect(notificationTarget('TEAM_INVITATION', 'inv1', 'participant')).toBe('/my-teams');
    expect(notificationTarget('MENTOR_SESSION', 's1', 'participant')).toBe('/notifications/sessions/s1');
  });

  it('lleva al docente a sus pantallas', () => {
    expect(notificationTarget('APPLICATION', 'a1', 'teacher')).toBe('/teacher/referrals?applicationId=a1');
    expect(notificationTarget('PROJECT', 'p1', 'teacher')).toBe('/teacher/projects/p1/follow-up');
    expect(notificationTarget('MENTOR_ASSIGNMENT', 'p1', 'teacher')).toBe('/teacher/assignments');
    expect(notificationTarget('MENTOR_SESSION', 's1', 'teacher')).toBe('/teacher/sessions?sessionId=s1');
    expect(notificationTarget('TEAM_INVITATION', 'inv1', 'teacher')).toBe('/my-teams');
  });

  it('lleva los avisos de entregables a la pantalla de cada perfil (el id es del hito)', () => {
    expect(notificationTarget('DELIVERABLE', 'st1', 'teacher')).toBe('/teacher/deliverables');
    expect(notificationTarget('DELIVERABLE', 'st1', 'participant')).toBeNull();
    expect(notificationTarget('DELIVERABLE', 'st1', 'admin')).toBe('/admin/projects');
  });

  it('devuelve null si la referencia es desconocida o falta', () => {
    expect(notificationTarget('OTRO', 'x', 'participant')).toBeNull();
    expect(notificationTarget(undefined, undefined, 'admin')).toBeNull();
  });
});

describe('relativeTime', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-18T12:00:00Z')); });
  afterEach(() => { vi.useRealTimers(); });

  it('usa un texto corto para lo reciente y fechas para lo antiguo', () => {
    expect(relativeTime('2026-10-18T11:59:40Z')).toBe('hace un momento');
    expect(relativeTime('2026-10-18T11:30:00Z')).toBe('hace 30 minutos');
    expect(relativeTime('2026-10-18T09:00:00Z')).toBe('hace 3 horas');
    expect(relativeTime('2026-10-15T12:00:00Z')).toBe('hace 3 días');
    expect(relativeTime('2026-09-01T12:00:00Z')).toMatch(/2026/);
  });

  it('devuelve vacío si la fecha no es válida', () => {
    expect(relativeTime('no-es-fecha')).toBe('');
  });
});
