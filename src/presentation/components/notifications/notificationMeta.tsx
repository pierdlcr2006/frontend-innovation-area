import { AlertTriangle, CalendarClock, FileCheck2, GraduationCap, MessageSquareText, Users } from 'lucide-react';
import type { UserProfile } from '@shared/roles';
import type { ReactNode } from 'react';
import { APPLICATION_STATUS_OPTIONS } from '../admin/AdminStatusBadge';

type Meta = { label: string; icon: ReactNode; tone: string };

const META: Record<string, Meta> = {
  APPLICATION_STATUS: {
    label: 'Postulaciones',
    icon: <FileCheck2 size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  },
  TEAM_INVITATION: {
    label: 'Equipos',
    icon: <Users size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-brand-100)] text-[var(--color-brand-600)]',
  },
  PROJECT_FEEDBACK: {
    label: 'Proyectos',
    icon: <MessageSquareText size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-success-bg)] text-[var(--color-success)]',
  },
  DELIVERABLE_SUBMITTED: {
    label: 'Proyectos',
    icon: <MessageSquareText size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-success-bg)] text-[var(--color-success)]',
  },
  REFERRAL_STATUS: {
    label: 'Postulaciones',
    icon: <FileCheck2 size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  },
  MENTOR_ASSIGNED: {
    label: 'Asesoría',
    icon: <GraduationCap size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-brand-100)] text-[var(--color-brand-600)]',
  },
  SESSION_SCHEDULED: {
    label: 'Asesoría',
    icon: <CalendarClock size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  },
  SESSION_REMINDER: {
    label: 'Asesoría',
    icon: <CalendarClock size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  },
  PROJECT_DELAY_ALERT: {
    label: 'Alertas',
    icon: <AlertTriangle size={18} aria-hidden="true" />,
    tone: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  },
};

export const NOTIFICATION_PREFERENCE_COPY: Record<string, { title: string; description: string }> = {
  APPLICATION_STATUS: { title: 'Estado de mis postulaciones', description: 'Cuando una postulación pasa a revisión, es observada, aceptada o rechazada.' },
  TEAM_INVITATION: { title: 'Invitaciones a equipos', description: 'Cuando alguien te invita a formar parte de su equipo.' },
  PROJECT_FEEDBACK: { title: 'Feedback de mentores', description: 'Cuando un mentor deja observaciones en tu proyecto.' },
  MENTOR_ASSIGNED: { title: 'Asignaciones de mentoría', description: 'Cuando te asignan como mentor de un proyecto y debes aceptar o rechazar.' },
  SESSION_SCHEDULED: { title: 'Sesiones de asesoría', description: 'Cuando se agenda o reprograma una sesión de asesoría.' },
  SESSION_REMINDER: { title: 'Recordatorios de sesión', description: 'Un aviso antes de cada sesión de asesoría.' },
  PROJECT_DELAY_ALERT: { title: 'Alertas de retraso', description: 'Cuando un proyecto tiene hitos vencidos o sin avance.' },
  DELIVERABLE_SUBMITTED: { title: 'Entregables enviados', description: 'Cuando un equipo envía un entregable para revisión.' },
  REFERRAL_STATUS: { title: 'Estado de mis referidos', description: 'Cuando un proyecto que referiste cambia de estado.' },
};

export function notificationMeta(eventType: string): Meta {
  return META[eventType] ?? { label: 'General', icon: <FileCheck2 size={18} aria-hidden="true" />, tone: 'bg-[var(--surface-subtle)] text-[var(--text-muted)]' };
}

// Ruta de destino del aviso según su referencia y el perfil activo.
const TARGETS: Record<UserProfile, Record<string, (id?: string | null) => string | null>> = {
  admin: {
    APPLICATION: () => '/admin/postulaciones',
    PROJECT: () => '/admin/projects',
    TEAM: () => '/admin/teams',
    TEAM_INVITATION: () => '/admin/teams',
    DELIVERABLE: () => '/admin/projects',
  },
  teacher: {
    APPLICATION: () => '/teacher/referrals',
    PROJECT: () => '/teacher/projects',
    MENTOR_ASSIGNMENT: () => '/teacher/assignments',
    MENTOR_SESSION: () => '/teacher/sessions',
    DELIVERABLE: () => '/teacher/deliverables',
    TEAM: () => '/my-teams',
    TEAM_INVITATION: () => '/my-teams',
  },
  participant: {
    APPLICATION: () => '/postulaciones',
    PROJECT: (id) => (id ? `/projects/${id}` : '/projects'),
    MENTOR_SESSION: () => '/asesor/sesiones',
    DELIVERABLE: () => '/projects',
    TEAM: () => '/my-teams',
    TEAM_INVITATION: () => '/my-teams',
  },
};

export function notificationTarget(referenceType: string | null | undefined, referenceId: string | null | undefined, profile: UserProfile): string | null {
  return TARGETS[profile][String(referenceType ?? '').toUpperCase()]?.(referenceId) ?? null;
}

// El backend puede mandar el código interno del estado ("cambió a OBSERVED"); se muestra la etiqueta en español.
const STATUS_LABELS = new Map(APPLICATION_STATUS_OPTIONS.map((o) => [o.value, o.label.toLowerCase()]));
export const translateStatusCodes = (text: string): string =>
  text.replace(/\b[A-Z]{3,}(?:_[A-Z]+)*\b/g, (code) => STATUS_LABELS.get(code) ?? code);

const RELATIVE = new Intl.RelativeTimeFormat('es-PE', { numeric: 'auto' });

export function relativeTime(value: string): string {
  const date = new Date(value);
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  if (Number.isNaN(diffSeconds)) return '';
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return 'hace un momento';
  if (abs < 3600) return RELATIVE.format(Math.round(diffSeconds / 60), 'minute');
  if (abs < 86400) return RELATIVE.format(Math.round(diffSeconds / 3600), 'hour');
  if (abs < 604800) return RELATIVE.format(Math.round(diffSeconds / 86400), 'day');
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}
