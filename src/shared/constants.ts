// src/shared/constants.ts
export const PROJECT_STATUS = {
  draft:      { label: 'Borrador',    color: '#94a3b8', bg: '#f1f5f9' },
  review:     { label: 'En revisión', color: '#f59e0b', bg: '#fffbeb' },
  approved:   { label: 'Aprobado',    color: '#10b981', bg: '#ecfdf5' },
  active:     { label: 'En curso',    color: '#1c9fe8', bg: 'rgba(28, 159, 232, 0.1)' },
  paused:     { label: 'Pausado',     color: '#f97316', bg: '#fff7ed' },
  rejected:   { label: 'Rechazado',  color: '#ef4444', bg: '#fef2f2' },
  finished:   { label: 'Finalizado',  color: '#8b5cf6', bg: '#f5f3ff' },
  archived:   { label: 'Archivado',   color: '#6b7280', bg: '#f9fafb' },
};

export const USER_ROLES = ['admin', 'coordinator', 'mentor', 'participant'];

export const HIERARCHY_LEVELS = ['sede', 'departamento', 'carrera', 'año'];

// Validación de correo compartida por los formularios de autenticación.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Ruta del frontend que recibe el token del correo de recuperación. Centralizada
// aquí para alinearla en un solo lugar con el enlace que emite el backend.
export const PASSWORD_RESET_PATH = '/auth/password/reset';
