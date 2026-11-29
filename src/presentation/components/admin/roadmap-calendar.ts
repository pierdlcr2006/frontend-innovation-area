import type { AdminProjectStage } from '@domain';

const dayLength = 86_400_000;
const shortDate = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const limaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' });

export function calendarDay(value?: string | null): number | null {
  if (!value) return null;
  const time = Date.parse(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(time) ? time / dayLength : null;
}

export const todayInLima = () => calendarDay(limaDate.format(new Date()))!;
export const formatRoadmapDay = (day: number, full = false) => (full ? fullDate : shortDate).format(day * dayLength);
export const formatRoadmapMonth = (day: number) => month.format(day * dayLength);

function mondayOf(day: number) {
  return day - ((day + 3) % 7 + 7) % 7;
}

export function buildRoadmapCalendar(stages: AdminProjectStage[], projectStart: string | null | undefined, projectEnd: string | null | undefined, today: number) {
  const entries = [...stages].sort((a, b) => a.orderIndex - b.orderIndex).map((stage) => {
    const start = calendarDay(stage.startDate);
    const end = calendarDay(stage.endDate);
    const daysLate = !stage.completed && end !== null ? Math.max(0, today - end) : 0;
    return { stage, start, end, daysLate };
  });
  const dates = [calendarDay(projectStart), calendarDay(projectEnd), ...entries.flatMap(({ start, end }) => [start, end])]
    .filter((day): day is number => day !== null);
  const first = mondayOf(dates.length ? Math.min(...dates) : today);
  const last = mondayOf(dates.length ? Math.max(...dates) : today) + 6;
  return { entries, first, last, weeks: (last - first + 1) / 7 };
}
