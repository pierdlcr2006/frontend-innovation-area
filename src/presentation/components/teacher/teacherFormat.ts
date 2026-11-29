import type { MentorSession } from '@domain';

// Las fechas sin hora (YYYY-MM-DD) se leen en hora local para no retroceder un día.
export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

const limaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' });
const limaTime = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

function daysSince(day: string): number {
  return (Date.parse(limaDate.format(new Date())) - Date.parse(day)) / 86_400_000;
}

export function formatMentorSessionTime(value: string): string {
  const date = new Date(value);
  const day = limaDate.format(date);
  return `${daysSince(day) === 0 ? 'Hoy' : formatDate(day)}, ${limaTime.format(date)}`;
}

export function formatMentorSubmission(value: string | null): string {
  if (!value) return 'Pendiente de evaluación';
  const day = limaDate.format(new Date(value));
  const elapsed = daysSince(day);
  if (elapsed === 0) return 'Enviado hoy';
  if (elapsed === 1) return 'Enviado ayer';
  return `Enviado el ${formatDate(day)}`;
}

export function formatMentorOverdue(day: string): string {
  const elapsed = daysSince(day);
  if (elapsed <= 0) return 'Hito vencido';
  return elapsed === 1 ? 'Vencido hace 1 día' : `Vencido hace ${elapsed} días`;
}

export const sessionHourLabel = limaTime;

export function sessionDateKey(time: Date) {
  return limaDate.format(time);
}

export function addSessionDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function currentSessionWeek() {
  const today = sessionDateKey(new Date());
  const day = new Date(`${today}T00:00:00Z`).getUTCDay();
  return addSessionDays(today, -((day + 6) % 7));
}

export function sessionDateStart(date: string) {
  return new Date(`${date}T00:00:00-05:00`).toISOString();
}

export function sessionTime(session: MentorSession) {
  const starts = new Date(session.startsAt);
  const ends = session.endsAt ? new Date(session.endsAt) : new Date(starts.getTime() + session.durationMinutes * 60_000);
  return `${sessionHourLabel.format(starts)} – ${sessionHourLabel.format(ends)}`;
}
