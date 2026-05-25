import type { UserType } from './types';

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
};

export const NO_SELECTION_VALUE = '__NONE__';

export const USER_TYPE_OPTIONS: SelectOption<UserType>[] = [
  { value: 'STUDENT', label: 'Participante' },
  { value: 'TEACHER', label: 'Mentor / docente' },
  { value: 'COORDINATOR', label: 'Coordinador' },
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'STAFF', label: 'Staff institucional' },
];

export const CAMPUS_OPTIONS: SelectOption[] = [
  { value: NO_SELECTION_VALUE, label: 'Sin sede asignada' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'TRUJILLO', label: 'Trujillo' },
  { value: 'CENTRO', label: 'Centro' },
];

export const ROLE_OPTIONS: SelectOption[] = [
  { value: 'STUDENT', label: 'Participante' },
  { value: 'TEACHER', label: 'Mentor / docente' },
  { value: 'INNOVATION_COORDINATOR', label: 'Coordinador de innovación' },
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'GUEST', label: 'Invitado / staff' },
];

export const ROLE_BY_USER_TYPE: Record<UserType, string> = {
  STUDENT: 'STUDENT',
  TEACHER: 'TEACHER',
  COORDINATOR: 'INNOVATION_COORDINATOR',
  ADMIN: 'ADMIN',
  STAFF: 'GUEST',
};

export const USER_TYPE_FIELD_RULES: Record<UserType, { showCampus: boolean; showCareer: boolean; showArea: boolean }> = {
  STUDENT: { showCampus: true, showCareer: true, showArea: false },
  TEACHER: { showCampus: true, showCareer: false, showArea: true },
  COORDINATOR: { showCampus: true, showCareer: false, showArea: true },
  ADMIN: { showCampus: false, showCareer: false, showArea: true },
  STAFF: { showCampus: true, showCareer: false, showArea: true },
};

export function normalizeOptionalSelect(value: string) {
  return value === NO_SELECTION_VALUE ? '' : value;
}
