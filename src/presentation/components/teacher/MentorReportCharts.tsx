import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '@presentation/components/teacher/teacherFormat';
import { teacherProjectFollowUpPath } from '@presentation/hooks/teacher/useTeacherRecordLink';
import type { useMentorReportCharts } from '@presentation/hooks/teacher/useMentorReportCharts';

const green = 'bg-[var(--mentor-report-green)]';
const gray = 'bg-[var(--color-brand-400)]';
const overdue = 'bg-[var(--mentor-report-overdue)]';
const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });

function Legend({ items }: { items: [string, string][] }) {
  return <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
    {items.map(([label, color]) => <li key={label} className="flex items-center gap-2"><span className={`size-2.5 ${color}`} aria-hidden="true" />{label}</li>)}
  </ul>;
}

function Chart({ title, description, pending, error, empty, children }: {
  title: string; description: string; pending?: boolean; error?: boolean; empty?: string; children: ReactNode;
}) {
  return <section className="min-w-0 space-y-3 px-1 py-5 lg:px-5">
    <h2 className="text-xl font-bold tracking-tight">{title}</h2>
    <p className="text-xs text-[var(--text-muted)]">{description}</p>
    {pending ? <p className="py-6 text-sm" role="status">Cargando datos…</p>
      : error ? <p className="py-6 text-sm" role="alert">No se pudieron cargar los datos de esta gráfica.</p>
        : empty ? <p className="py-6 text-sm text-[var(--text-secondary)]">{empty}</p> : children}
  </section>;
}

export function MentorReportCharts({ activities, projects, upcoming, valid }: ReturnType<typeof useMentorReportCharts> & { valid: boolean }) {
  const weeks = activities?.data?.weeks ?? [];
  const hours = activities?.data?.hours ?? [];
  const maximum = Math.max(1, ...weeks.map((week) => week.done + week.scheduled));
  const largest = Math.max(1, ...hours.map((item) => item.minutes));

  return <div className="grid border-y border-[var(--border-default)] lg:grid-cols-2 lg:[&>section:nth-child(even)]:border-l [&>section:nth-child(n+2)]:border-t lg:[&>section:nth-child(2)]:border-t-0 [&>section]:border-[var(--border-default)]">
    <Chart title="Sesiones por semana" description="Semanas iniciadas el lunes · período seleccionado" pending={valid && !activities}
      error={activities?.error} empty={!valid ? 'Selecciona un rango válido.' : !weeks.length ? 'No hay sesiones en este período.' : undefined}>
      <div className="overflow-x-auto" tabIndex={0} aria-label="Gráfica de sesiones por semana">
        <ul className="flex gap-2" style={{ minWidth: weeks.length * 58 }}>
          {weeks.map(({ start, label, done, scheduled }) => (
            <li key={start} className="flex min-w-0 flex-1 flex-col items-center text-xs" aria-label={`${label}: ${done} realizadas, ${scheduled} programadas`}>
              <span className="flex h-32 w-full items-end justify-center border-b border-[var(--border-default)]" aria-hidden="true">
                <span className="relative flex w-3/4 max-w-20 flex-col" style={{ height: `${(done + scheduled) / maximum * 82}%` }}>
                  <span className="absolute -top-5 w-full text-center font-semibold">{done + scheduled}</span>
                  {scheduled > 0 && <span className={gray} style={{ flex: scheduled }} />}
                  {done > 0 && <span className={green} style={{ flex: done }} />}
                </span>
              </span>
              <span className="mt-2 text-center">{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <Legend items={[[ 'Realizadas', green ], [ 'Programadas', gray ]]} />
    </Chart>
    <Chart title="Horas de asesoría realizada" description="Duración registrada de las sesiones cerradas · período seleccionado" pending={valid && !activities}
      error={activities?.error} empty={!valid ? 'Selecciona un rango válido.' : !hours.length ? 'No hay sesiones realizadas en este período.' : undefined}>
      <ul className="max-h-56 space-y-4 overflow-y-auto py-3 pr-2">
        {hours.map(({ id, name, minutes }) => (
          <li key={id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-3 text-sm">
            <span className="break-words">{name}</span>
            <span className="h-px border-b border-[var(--border-default)]" aria-hidden="true">
              <span className={`relative block h-px ${green}`} style={{ width: `${minutes / largest * 100}%` }}>
                <span className={`absolute right-0 top-1/2 size-2.5 -translate-y-1/2 rounded-full ${green}`} />
              </span>
            </span>
            <strong className="whitespace-nowrap tabular-nums">{number.format(minutes / 60)} h</strong>
          </li>
        ))}
      </ul>
    </Chart>
    <Chart title="Avance de hitos por proyecto" description="Estado actual de los proyectos asesorados" pending={!projects}
      error={projects?.error} empty={!projects?.data?.length ? 'No hay proyectos asesorados.' : undefined}>
      <ul className="max-h-56 space-y-3 overflow-y-auto pr-2">
        {projects?.data?.map(({ projectId, projectName, totalStages, completedStages, overdueStages }) => {
          const pending = Math.max(0, totalStages - completedStages - overdueStages);
          const segments: [string, number, string][] = [['Completados', completedStages, green], ['Pendientes sin vencer', pending, gray], ['Vencidos', overdueStages, overdue]];
          return <li key={projectId} className="space-y-1 text-sm">
            <div className="flex justify-between gap-2"><span className="break-words">{projectName}</span>
              <span className="shrink-0 tabular-nums">{totalStages ? `${completedStages} de ${totalStages}` : 'Sin hitos'}</span></div>
            {totalStages > 0 && <div className="flex h-3 overflow-hidden" role="img"
              aria-label={segments.map(([label, count]) => `${label}: ${count}`).join(', ')}>
              {segments.map(([label, count, color]) => count > 0 && <span key={label} title={`${label}: ${count}`} className={color} style={{ flex: count }} />)}
            </div>}
          </li>;
        })}
      </ul>
      <Legend items={[[ 'Completados', green ], [ 'Pendientes sin vencer', gray ], [ 'Vencidos', overdue ]]} />
    </Chart>
    <Chart title="Próximas entregas" description="Hasta cinco hitos pendientes, en orden de vencimiento" pending={!upcoming}
      error={upcoming?.error} empty={!upcoming?.data?.length ? 'No hay próximas entregas.' : undefined}>
      <ol className="grid gap-3 border-l border-[var(--border-default)] pl-4 text-sm sm:grid-flow-col sm:auto-cols-[minmax(8rem,1fr)] sm:gap-0 sm:overflow-x-auto sm:border-l-0 sm:pl-0 sm:pt-2">
        {upcoming?.data?.map(({ id, projectId, stageName, projectName, dueDate }) => (
          <li key={id} className="relative break-words sm:border-t sm:border-[var(--border-default)] sm:px-2 sm:pt-3">
            <span aria-hidden="true" className={`absolute -left-[21px] top-1.5 size-2.5 rounded-full sm:top-0 sm:left-2 sm:-translate-y-1/2 ${green}`} />
            <time className="block text-xs font-semibold" dateTime={dueDate}>{formatDate(dueDate)}</time>
            <Link className="font-semibold underline-offset-2 hover:underline focus-visible:underline" to={teacherProjectFollowUpPath(projectId, id)}>{stageName}</Link>
            <p className="text-xs text-[var(--text-muted)]">{projectName}</p>
          </li>
        ))}
      </ol>
    </Chart>
  </div>;
}
