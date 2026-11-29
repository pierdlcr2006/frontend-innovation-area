import { CalendarDays, Clock, FileText } from 'lucide-react';
import type { MentorProjectOverview, ProjectDeliverable } from '@domain';
import { DeliverableStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { cn } from '@shared/utils';
import { MentorProjectCoverImage } from './MentorProjectCover';
import { formatDate, formatDateTime } from './teacherFormat';

interface MentorDeliverableCardProps {
  deliverable: ProjectDeliverable;
  project: MentorProjectOverview;
  cover?: string;
  linked: boolean;
  onEvaluate: () => void;
}

// La tarjeta de Entregables identifica el proyecto y presenta un único hito evaluable.
export function MentorDeliverableCard({ deliverable, project, cover, linked, onEvaluate }: MentorDeliverableCardProps) {
  const { id, stageName, dueDate, submittedAt, status, revision, fileName, latestEvaluation } = deliverable;
  const pendingEvaluation = status === 'SUBMITTED';
  const previousGrade = latestEvaluation && latestEvaluation.revision < revision;
  const missingReceipt = status === 'PENDING' ? 'Aún no entregado' : 'Sin fecha de recepción';
  const titleId = `mentor-deliverable-title-${id}`;

  return (
    <Card
      id={`mentor-deliverable-${id}`}
      role="article"
      aria-labelledby={titleId}
      tabIndex={linked ? -1 : undefined}
      className="mentor-surface @container flex h-full flex-col overflow-hidden border border-[var(--border-default)] p-0 transition-none focus:outline-none [--shadow-raised-panel:var(--shadow-elevated)]"
    >
      <div className="grid shrink-0 border-b border-[var(--border-default)] sm:min-h-28 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:min-h-32">
        <div className="relative grid">
          <MentorProjectCoverImage cover={cover} className="aspect-[2.5/1] sm:aspect-auto" />
          <DeliverableStatusBadge
            status={status}
            className={cn(
              'mentor-project-status absolute start-[var(--space-3)] top-[var(--space-3)] me-[var(--space-3)] text-left normal-case tracking-normal',
              pendingEvaluation && 'border-[var(--color-warning)]/25 bg-[var(--color-warning-bg)] text-[color-mix(in_srgb,var(--color-warning)_49%,var(--color-brand-600))]',
            )}
          />
        </div>
        <div className="flex min-w-0 flex-col justify-center gap-[var(--space-1)] px-[var(--space-4)] py-[var(--space-4)] lg:px-[var(--space-6)]">
          <p className="break-words text-[length:var(--text-xl)] font-bold leading-tight lg:text-[length:var(--text-2xl)]">{project.projectName}</p>
          {project.teamName && <p className="break-words text-sm text-[var(--text-secondary)] lg:text-base">{project.teamName}</p>}
        </div>
      </div>

      <div className="grid min-w-0 flex-1 content-start gap-[var(--space-3)] p-[var(--space-4)] lg:px-[var(--space-6)] @min-[30rem]:grid-cols-2 @min-[30rem]:content-center">
        <div className="flex min-w-0 items-start gap-[var(--space-3)]">
          <FileText size={21} className="mt-[var(--space-1)] shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
          <div className="min-w-0 space-y-[var(--space-1)]">
            <h2 id={titleId} className="break-words text-[length:var(--text-lg)] font-bold leading-tight">{stageName}</h2>
            <p className="text-sm text-[var(--text-secondary)]">Revisión: {revision > 0 ? revision : 'Sin revisión'}</p>
            <p className="break-words text-sm text-[var(--text-secondary)]">Archivo: {fileName || 'Sin archivo'}</p>
            <p className="break-words text-sm">
              {latestEvaluation ? <>
                <strong>{previousGrade ? 'Nota anterior' : 'Nota'}: {latestEvaluation.totalScore}/10</strong>
                {previousGrade && <span className="text-[var(--text-secondary)]"> (Revisión {latestEvaluation.revision})</span>}
              </> : <span className="text-[var(--text-secondary)]">Nota: Sin evaluación</span>}
            </p>
          </div>
        </div>

        <div className="space-y-[var(--space-1)] text-sm text-[var(--text-secondary)]">
          <p className="flex items-start gap-[var(--space-2)]">
            <CalendarDays size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>Fecha límite: {dueDate ? <time dateTime={dueDate}>{formatDate(dueDate)}</time> : 'Sin fecha límite'}</span>
          </p>
          <p className="flex items-start gap-[var(--space-2)]">
            <Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>Recibido: {submittedAt ? <time dateTime={submittedAt}>{formatDateTime(submittedAt)}</time> : missingReceipt}</span>
          </p>
          {pendingEvaluation && (
            <Button
              type="button"
              variant="navy"
              onClick={onEvaluate}
              className="mentor-raised-action mentor-raised-action--navy mt-[var(--space-3)] h-11 min-w-[7.5rem] px-[var(--space-6)] font-semibold normal-case tracking-normal hover:brightness-110 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-brand)] sm:h-9"
            >
              Evaluar
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
