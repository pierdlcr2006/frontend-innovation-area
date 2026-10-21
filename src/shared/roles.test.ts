import { describe, expect, it } from 'vitest';
import { getUserProfile, isAdminRole, isTeacherRole } from './roles';

describe('getUserProfile', () => {
  it('reconoce administradores por cualquiera de sus códigos', () => {
    expect(getUserProfile(['ADMIN'])).toBe('admin');
    expect(getUserProfile(['SUPER_ADMIN'])).toBe('admin');
    expect(getUserProfile(['INNOVATION_ADMIN'])).toBe('admin');
  });

  it('trata como participante al estudiante y a roles desconocidos', () => {
    expect(getUserProfile(['STUDENT'])).toBe('participant');
    expect(getUserProfile([])).toBe('participant');
    expect(getUserProfile(['ALGO_RARO'])).toBe('participant');
  });

  it('no distingue mayúsculas de minúsculas', () => {
    expect(getUserProfile(['admin'])).toBe('admin');
    expect(getUserProfile(['teacher'])).toBe('teacher');
  });

  it('reconoce al docente por el rol TEACHER', () => {
    expect(getUserProfile(['TEACHER'])).toBe('teacher');
    expect(isTeacherRole(['TEACHER'])).toBe(true);
    expect(isTeacherRole(['STUDENT'])).toBe(false);
  });

  it('da precedencia admin > teacher > participant cuando hay roles mixtos', () => {
    expect(getUserProfile(['TEACHER', 'ADMIN'])).toBe('admin');
    expect(getUserProfile(['STUDENT', 'TEACHER'])).toBe('teacher');
    expect(isAdminRole(['TEACHER'])).toBe(false);
  });
});
