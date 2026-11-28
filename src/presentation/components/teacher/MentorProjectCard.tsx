import { ArrowRight, CalendarDays, CircleAlert, ClipboardCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MentorProjectOverview } from '@domain';
import { ProjectStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { Card } from '@presentation/components/ui/Card';
import { teacherProjectFollowUpPath } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';
import { MentorProjectCover } from './MentorProjectCover';
import { formatDate } from './teacherFormat';

interface MentorProjectCardProps {
  project: MentorProjectOverview;
  compactAction: boolean;
}

// Reúne los hitos y el feedback del resumen de mentoría en el listado docente.
export function MentorProjectCard({ project, compactAction }: MentorProjectCardProps) {
  const { completedStages, totalStages, overdueStages, nextDueDate } = project;
  const nextDelivery = formatDate(nextDueDate);
  const allStagesCompleted = totalStages > 0 && completedStages === totalStages;
  const stageSummary = totalStages === 0
    ? 'Sin hitos definidos'
    : totalStages === 1
      ? `${completedStages} de 1 hito completado`
      : `${completedStages} de ${totalStages} hitos completados`;

  return (
    <Card className="mentor-surface flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] p-0 transition-none [--shadow-raised-panel:var(--shadow-elevated)]">
      <div className="grid shrink-0 border-b border-[var(--border-default)] sm:min-h-28 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="relative grid min-w-0">
          <MentorProjectCover projectId={project.projectId} className="aspect-[3/1] sm:aspect-auto" />
          <ProjectStatusBadge status={project.status} className="mentor-project-status absolute start-[var(--space-3)] top-[var(--space-3)] me-[var(--space-3)] text-left normal-case tracking-normal" />
        </div>
        <div className="flex min-w-0 flex-col justify-center gap-[var(--space-1)] p-[var(--space-3)] lg:px-[var(--space-4)]">
          <h2 className="break-words text-[length:var(--text-lg)] font-bold leading-tight tracking-[var(--tracking-tight)] sm:text-[length:var(--text-xl)]">
            {project.projectName}
          </h2>
          <p className="break-words text-sm text-[var(--text-secondary)] lg:text-base">{project.teamName?.trim() || 'Sin equipo registrado'}</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-2)] p-[var(--space-3)] lg:px-[var(--space-4)]">
        <ul role="list" className="flex flex-wrap items-center gap-x-[var(--space-5)] gap-y-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)]">
          <li className="inline-flex items-center gap-[var(--space-2)]">
            <ClipboardCheck size={18} className={cn('shrink-0', allStagesCompleted && 'text-[var(--color-success)]')} aria-hidden="true" />
            {stageSummary}
          </li>
          <li className="inline-flex items-center gap-[var(--space-2)]">
            <CalendarDays size={18} className="shrink-0" aria-hidden="true" />
            {nextDueDate && nextDelivery !== '—'
              ? <span>Próxima entrega <time dateTime={nextDueDate}>{nextDelivery}</time></span>
              : 'Sin próxima entrega'}
          </li>
          <li className={cn('inline-flex items-center gap-[var(--space-2)]', overdueStages > 0 && 'text-[var(--btn-danger-hover)]')}>
            <CircleAlert size={18} className="shrink-0" aria-hidden="true" />
            {overdueStages === 0 ? 'Sin hitos vencidos' : overdueStages === 1 ? '1 hito vencido' : `${overdueStages} hitos vencidos`}
          </li>
        </ul>

        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-[var(--border-default)] pt-[var(--space-2)] sm:gap-4">
          <div className="min-w-0">
            <p className="text-[length:var(--text-sm)] font-bold">Último feedback</p>
            <p className="mt-[var(--space-1)] line-clamp-2 min-h-10 break-words ps-2 text-sm leading-5 text-[var(--text-secondary)]">
              {project.lastFeedback?.trim() || 'Todavía no hay feedback registrado.'}
            </p>
          </div>
          <Link
            to={teacherProjectFollowUpPath(project.projectId)}
            className={cn(
              'mentor-raised-action mentor-raised-action--navy inline-flex min-h-11 items-center justify-center gap-1.5 bg-[var(--color-brand-500)] text-xs font-semibold text-[var(--text-inverse)] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-500)] sm:min-h-9 sm:text-sm',
              compactAction ? 'px-[var(--space-2)]' : 'px-[var(--space-4)]',
            )}
          >
            Ver seguimiento <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
