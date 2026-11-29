import { useState, type ReactNode } from 'react';
import type { AdminProjectStage } from '@domain';
import { Button } from '@presentation/components/ui/Button';
import { cn } from '@shared/utils';

const day = 86_400_000;
const dateLabel = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' });
const monthLabel = new Intl.DateTimeFormat('es-PE', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const statusStyles = {
  Completado: 'bg-[var(--color-success)]',
  'En curso': 'bg-[var(--color-info)]',
  Pendiente: 'bg-[var(--color-brand-400)]',
  Vencido: 'bg-[var(--color-danger)]',
};

function parseDate(value?: string | null) {
  return value ? Date.parse(value.slice(0, 10) + 'T00:00:00Z') : NaN;
}

function statusFor(completed: boolean, start: number, end: number, today: number): keyof typeof statusStyles {
  if (completed) return 'Completado';
  if (end < today) return 'Vencido';
  if (start <= today && today <= end) return 'En curso';
  return 'Pendiente';
}

// Usa las fechas reales de las etapas. Las columnas respetan la duración de cada mes.
export function ProjectScheduleChart({ stages, image }: { stages: AdminProjectStage[]; image: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string>();
  const today = parseDate(new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date()));
  const rows = [...stages].sort((a, b) => a.orderIndex - b.orderIndex).map((stage) => {
    const start = parseDate(stage.startDate);
    const end = parseDate(stage.endDate);
    const dates = [start, end].filter(Number.isFinite);
    return {
      ...stage, start, end, dates,
      status: statusFor(stage.completed, start, end, today),
      range: dates.length === 2 ? `${dateLabel.format(start)} – ${dateLabel.format(end)}`
        : dates.length ? `${Number.isFinite(start) ? 'Inicio' : 'Límite'}: ${dateLabel.format(dates[0])}` : 'Sin fechas',
    };
  });
  const selected = rows.find(({ id }) => id === selectedId) ?? rows.find(({ status }) => status === 'En curso') ?? rows[0];
  const dates = rows.flatMap((row) => row.dates);
  const first = new Date(Math.min(...dates));
  const last = new Date(Math.max(...dates));
  const start = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1);
  const end = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1);
  const percent = (value: number) => (value - start) / (end - start) * 100;
  const months: { label: string; width: string }[] = [];
  for (let cursor = start; cursor < end;) {
    const date = new Date(cursor);
    const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
    months.push({ label: monthLabel.format(cursor), width: `${percent(next) - percent(cursor)}%` });
    cursor = next;
  }

  if (!selected) return <p className="text-sm text-[var(--text-secondary)]">Este proyecto aún no tiene etapas registradas.</p>;

  return (
    <div className="min-w-0 space-y-4">
      <ul aria-label="Estados de las etapas" className="flex flex-wrap justify-end gap-x-4 gap-y-2 text-xs sm:text-sm">
        {Object.entries(statusStyles).map(([status, color]) => <li key={status} className="flex items-center gap-2">
          <span aria-hidden="true" className={cn('h-2.5 w-4 rounded-[var(--radius-sm)]', color)} />{status}
        </li>)}
      </ul>
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-default)]" tabIndex={months.length ? 0 : undefined} aria-label="Calendario de etapas" role="region">
        <div style={months.length ? { minWidth: `calc(16rem + ${months.length * 3.5}rem)` } : undefined}>
          <div className="flex bg-linear-to-b from-[var(--color-brand-700)] to-[var(--color-brand-600)] text-sm font-bold text-[var(--text-inverse)]">
            <div className="sticky left-0 z-10 w-44 shrink-0 sm:w-64 bg-[var(--color-brand-600)] px-4 py-3">Etapa</div>
            <div className="flex flex-1">{months.map(({ label, width }) => <span key={label} style={{ width }} className="py-3 text-center text-xs">{label}</span>)}</div>
          </div>
          {rows.map((row) => {
            const active = row.id === selected.id;
            const valid = row.dates.length === 2 && row.end >= row.start;
            const labelWidth = months.length ? 'w-44 sm:w-64' : 'w-full';
            return <div key={row.id} className="flex border-t border-[var(--border-default)]">
              <Button type="button" variant="ghost" aria-pressed={active} onClick={() => setSelectedId(row.id)}
                className={cn('sticky left-0 z-10 h-auto min-h-16 shrink-0 justify-start rounded-none px-4 py-2 text-left normal-case tracking-normal', labelWidth,
                  active ? 'bg-[var(--color-info-bg)]' : 'bg-[var(--surface-base)]')}>
                <span>
                  <span className="block font-bold text-[var(--text-primary)]">{row.name}</span>
                  <span className="block text-xs font-normal">{row.range} · {row.status}</span>
                </span>
              </Button>
              {months.length > 0 && <div className={cn('relative flex flex-1 items-center', active && 'bg-[var(--color-info-bg)]')}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
                  {months.map(({ label, width }) => <span key={label} style={{ width }} className="border-l border-[var(--border-default)]" />)}
                </div>
                {valid && <span aria-hidden="true" style={{ left: `${percent(row.start)}%`, width: `${percent(row.end + day) - percent(row.start)}%` }}
                  className={cn('absolute h-5 rounded-[var(--radius-sm)]', statusStyles[row.status], active && 'ring-2 ring-[var(--color-brand-500)] ring-offset-2')} />}
              </div>}
            </div>;
          })}
        </div>
      </div>
      <section className="relative isolate flex min-h-32 items-center overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-brand-600)] text-[var(--text-inverse)] sm:min-h-36">
        <div aria-hidden="true" className="absolute inset-0 -z-20">{image}</div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[var(--color-brand-600)] via-[var(--color-brand-600)]/85 to-[var(--color-brand-600)]/60 sm:to-[var(--color-brand-600)]/25" />
        <div aria-live="polite" className="min-w-0 px-4 py-5 sm:max-w-[65%] sm:px-6">
          <h2 className="break-words text-lg font-bold">{selected.name}</h2>
          <p className="mt-1 text-sm">{selected.range} · {selected.status}</p>
          {selected.description && <p className="mt-2 max-w-[65ch] whitespace-pre-wrap break-words text-sm">{selected.description}</p>}
        </div>
      </section>
    </div>
  );
}
