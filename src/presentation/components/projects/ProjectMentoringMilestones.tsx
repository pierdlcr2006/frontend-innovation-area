import { CalendarDays, CheckCircle2, Circle } from 'lucide-react';
import type { AdminProjectStage } from '@domain';
import { formatDate } from '@presentation/components/teacher/teacherFormat';
import { Button } from '@presentation/components/ui/Button';
import { cn } from '@shared/utils';

interface ProjectMentoringMilestonesProps {
  stages: AdminProjectStage[];
  focusStageId?: string | null;
  busy: string | null;
  onComplete: (stage: AdminProjectStage) => void;
  layout?: 'list' | 'timeline';
}

// La lista y la línea de tiempo comparten los estados, acciones y focos de mentoría.
export function ProjectMentoringMilestones({
  stages, focusStageId, busy, onComplete, layout = 'list',
}: ProjectMentoringMilestonesProps) {
  const timeline = layout === 'timeline';

  if (stages.length === 0) {
    return <p className="py-[var(--space-2)] text-sm text-[var(--text-muted)]">El proyecto no tiene hitos en su cronograma.</p>;
  }

  return (
    <ol role="list" className={cn('flex flex-col', !timeline && 'divide-y divide-[var(--border-subtle)]')}>
      {stages.map((stage, index) => {
        const Icon = stage.completed ? CheckCircle2 : Circle;
        const raisedMarker = timeline && stage.completed;
        const isFocused = stage.id === focusStageId;
        const planned = stage.startDate && stage.endDate
          ? `${formatDate(stage.startDate)} – ${formatDate(stage.endDate)}`
          : stage.endDate ? `Hasta el ${formatDate(stage.endDate)}`
            : stage.startDate ? `Desde el ${formatDate(stage.startDate)}` : 'Sin fechas previstas';

        return (
          <li
            key={stage.id}
            id={`mentor-stage-${stage.id}`}
            tabIndex={isFocused ? -1 : undefined}
            className={cn(
              'relative flex gap-[var(--space-3)] py-[var(--space-3)]',
              timeline ? 'items-start' : 'items-center',
              isFocused && 'rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand-500)]',
              isFocused && !timeline && 'px-[var(--space-2)]',
            )}
          >
            <div className={cn(
              'flex shrink-0 items-center justify-center',
              timeline && 'z-10 size-10',
              timeline && !stage.completed && 'rounded-[var(--radius-md)] bg-[var(--surface-subtle)]',
              raisedMarker && 'mentor-milestone-complete',
            )}>
              <Icon size={20} className={raisedMarker ? undefined : stage.completed ? 'text-[var(--color-success)]' : 'text-[var(--text-muted)]'} aria-label={stage.completed ? 'Completado' : 'Pendiente'} />
            </div>
            {timeline && index < stages.length - 1 && <span aria-hidden="true" className="absolute start-5 top-12 h-full w-px bg-[var(--border-strong)]" />}
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-[var(--space-3)] gap-y-[var(--space-2)]">
              <div className="min-w-0">
                <p className={cn('break-words font-semibold', timeline ? 'text-base' : 'text-sm')}>{stage.name}</p>
                <p className="mt-[var(--space-1)] flex flex-wrap items-center gap-x-[var(--space-3)] gap-y-[var(--space-1)] text-xs tabular-nums text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-[var(--space-1)]">
                    {timeline && <CalendarDays size={14} className="shrink-0" aria-hidden="true" />}
                    {timeline && stage.startDate && stage.endDate ? 'Planificado: ' : ''}{planned}
                  </span>
                  {stage.completed && (
                    <span className={cn(timeline && 'font-medium text-[color-mix(in_srgb,var(--color-success)_62%,var(--color-brand-600))]')}>
                      {stage.completedAt ? `Completado: ${formatDate(stage.completedAt)}` : 'Completado'}
                    </span>
                  )}
                </p>
              </div>
              {!stage.completed && (
                <Button type="button" variant="ghost" size="sm" disabled={busy === stage.id} onClick={() => onComplete(stage)} className="min-h-11 shrink-0 border border-[var(--border-default)] px-[var(--space-3)] normal-case">
                  {busy === stage.id ? 'Guardando…' : 'Completar'}
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
