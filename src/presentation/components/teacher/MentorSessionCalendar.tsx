import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { MentorSession } from '@domain';
import { Button } from '@presentation/components/ui/Button';
import { addSessionDays, currentSessionWeek, sessionDateKey, sessionHourLabel, sessionTime } from '@presentation/components/teacher/teacherFormat';

const dateLabel = new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const dayLabel = new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC', weekday: 'short' });
export function MentorSessionCalendar({ week, sessions, name, onWeekChange, onSelect, isLoading, onSchedule }: {
  week: string;
  isLoading: boolean;
  sessions: MentorSession[];
  name: (session: MentorSession) => string;
  onWeekChange: (week: string) => void;
  onSelect: (session: MentorSession) => void;
  onSchedule?: (start: string) => void;
}) {
  const days = Array.from({ length: 7 }, (_, index) => addSessionDays(week, index));
  const events = new Map<string, MentorSession[]>();
  const hours = new Set(Array.from({ length: 11 }, (_, index) => index + 8));
  for (const session of [...sessions].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))) {
    if (session.status === 'CANCELLED') continue;
    const start = new Date(session.startsAt);
    const hour = Number(sessionHourLabel.format(start).slice(0, 2));
    const key = `${sessionDateKey(start)}-${hour}`;
    hours.add(hour);
    events.set(key, [...(events.get(key) ?? []), session]);
  }
  const title = `${dateLabel.format(new Date(week))} – ${dateLabel.format(new Date(days[6]))} de ${days[6].slice(0, 4)}`;
  const now = new Date();
  const today = sessionDateKey(now);
  const todayHour = Number(sessionHourLabel.format(now).slice(0, 2));
  const slotTime = (day: string, hour: number) => `${day}T${String(hour).padStart(2, '0')}:00`;
  const canSchedule = (day: string, hour: number) => day > today || (day === today && hour > todayHour);
  const sortedHours = [...hours].sort((a, b) => a - b);

  return (
    <section aria-label="Agenda semanal" className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><CalendarDays size={18} aria-hidden="true" />Agenda semanal</h2>
        <div className="flex flex-wrap items-center gap-1">
          <Button size="sm" variant="ghost" aria-label="Semana anterior" className="size-11 p-0"
            onClick={() => onWeekChange(addSessionDays(week, -7))}><ChevronLeft size={18} aria-hidden="true" /></Button>
          <span aria-live="polite" className="text-sm font-medium">{title}</span>
          <Button size="sm" variant="ghost" aria-label="Semana siguiente" className="size-11 p-0"
            onClick={() => onWeekChange(addSessionDays(week, 7))}><ChevronRight size={18} aria-hidden="true" /></Button>
          <Button size="sm" variant="ghost" className="min-h-11 normal-case tracking-normal"
            onClick={() => onWeekChange(currentSessionWeek())}>Hoy</Button>
        </div>
      </div>
      {!isLoading && !events.size && <p className="text-sm text-[var(--text-muted)]">No hay sesiones en esta semana.</p>}
      {isLoading && <p role="status" className="text-sm text-[var(--text-muted)]">Cargando semana…</p>}
      {onSchedule && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Elige un horario para agendar la sesión.</p>
          <div className="flex flex-wrap gap-2 md:hidden">
            {days.map(day => {
              const hour = day === today ? Math.max(9, todayHour + 1) : 9;
              return hour < 24 && canSchedule(day, hour) ? (
                <Button key={day} size="sm" variant="navy" className="mentor-raised-action mentor-raised-action--slate min-h-11 normal-case tracking-normal"
                  aria-label={`Agendar el ${dateLabel.format(new Date(day))}`}
                  onClick={() => onSchedule(slotTime(day, hour))}>
                  {dayLabel.format(new Date(day))} {dateLabel.format(new Date(day))}
                </Button>
              ) : null;
            })}
          </div>
        </div>
      )}
      <ul aria-label="Sesiones por día" className="space-y-2 md:hidden">
        {days.flatMap(day => {
          const daily = sortedHours.flatMap(hour => events.get(`${day}-${hour}`) ?? []);
          return daily.length ? [
            <li key={day} className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
              <h3 className="capitalize text-sm font-semibold">{dayLabel.format(new Date(day))} {dateLabel.format(new Date(day))}</h3>
              {daily.map(session => (
                <Button key={session.id} variant="ghost" className="mt-1 min-h-11 w-full justify-start text-left normal-case tracking-normal"
                  onClick={() => onSelect(session)}>{sessionTime(session)} · {name(session)}</Button>
              ))}
            </li>,
          ] : [];
        })}
      </ul>
      <div className="hidden overflow-x-auto md:block rounded-[var(--radius-md)] border border-[var(--border-default)]">
        <table aria-label={`Sesiones de la semana del ${title}`} className="w-full min-w-[48rem] table-fixed border-collapse text-left text-xs">
          <thead className="bg-[var(--surface-subtle)]">
            <tr>
              <th scope="col" className="w-16 p-2">Hora</th>
              {days.map(day => (
                <th key={day} scope="col" className="border-l border-[var(--border-default)] p-2 capitalize">
                  {dayLabel.format(new Date(day))}<span className="block font-normal">{dateLabel.format(new Date(day))}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedHours.map(hour => (
              <tr key={hour} className="h-11 border-t border-[var(--border-default)] align-top">
                <th scope="row" className="bg-[var(--surface-subtle)] p-2 font-medium">{String(hour).padStart(2, '0')}:00</th>
                {days.map(day => (
                  <td key={day} className="space-y-1 border-l border-[var(--border-default)] p-1">
                    {events.get(`${day}-${hour}`)?.map(session => (
                      <Button key={session.id} size="sm" variant="ghost" onClick={() => onSelect(session)}
                        className="h-auto min-h-11 w-full flex-col items-start gap-0.5 rounded-[var(--radius-sm)] border-l-2 border-[var(--color-accent-600)] bg-[var(--surface-subtle)] px-2 py-1.5 text-left normal-case leading-snug tracking-normal">
                        <span className="w-full break-words">{name(session)}</span>
                        <span className="font-normal tabular-nums">{sessionTime(session)}</span>
                      </Button>
                    ))}
                    {onSchedule && canSchedule(day, hour) && !(events.get(`${day}-${hour}`)?.length) && (
                      <Button size="sm" variant="ghost" onClick={() => onSchedule(slotTime(day, hour))}
                        aria-label={`Agendar el ${dateLabel.format(new Date(day))} a las ${String(hour).padStart(2, '0')}:00`}
                        className="h-full min-h-9 w-full rounded-[var(--radius-sm)] p-0 text-[var(--text-muted)]">
                        <Plus size={14} aria-hidden="true" />
                      </Button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
