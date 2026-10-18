import { FileCheck2, MessageSquareText, Users } from 'lucide-react';
import type { ReactNode } from 'react';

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
};

export const NOTIFICATION_PREFERENCE_COPY: Record<string, { title: string; description: string }> = {
  APPLICATION_STATUS: { title: 'Estado de mis postulaciones', description: 'Cuando una postulación pasa a revisión, es observada, aceptada o rechazada.' },
  TEAM_INVITATION: { title: 'Invitaciones a equipos', description: 'Cuando alguien te invita a formar parte de su equipo.' },
  PROJECT_FEEDBACK: { title: 'Feedback de mentores', description: 'Cuando un mentor deja observaciones en tu proyecto.' },
};

export function notificationMeta(eventType: string): Meta {
  return META[eventType] ?? { label: 'General', icon: <FileCheck2 size={18} aria-hidden="true" />, tone: 'bg-[var(--surface-subtle)] text-[var(--text-muted)]' };
}

// Ruta de destino del aviso según su referencia y el perfil activo.
export function notificationTarget(referenceType: string | null | undefined, referenceId: string | null | undefined, isAdmin: boolean): string | null {
  switch (String(referenceType ?? '').toUpperCase()) {
    case 'APPLICATION': return isAdmin ? '/admin/postulaciones' : '/postulaciones';
    case 'PROJECT': return isAdmin ? '/admin/projects' : referenceId ? `/projects/${referenceId}` : '/projects';
    case 'TEAM': return isAdmin ? '/admin/teams' : '/my-teams';
    default: return null;
  }
}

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
