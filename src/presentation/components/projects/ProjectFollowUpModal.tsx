import { useState } from 'react';
import { CheckCircle2, Circle, GraduationCap } from 'lucide-react';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { ProjectStatusBadge } from '../admin/AdminStatusBadge';
import { MentoringFeedbackSection } from './MentoringFeedbackSection';
import { PublicProfileModal } from '../profile/PublicProfileModal';
import { useProjectMentoring } from '../../hooks/projects/useProjectMentoring';
import { usePublicProfile } from '../../hooks/profile/usePublicProfile';
import { useFocusTeacherRecord } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';

// Las fechas sin hora (YYYY-MM-DD) se interpretan en hora local para no retroceder un día.
const fmt = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
};

function MentorChip({ userId, joinedAt, onOpen }: { userId: string; joinedAt: string; onOpen: (id: string) => void }) {
  const { profile } = usePublicProfile(userId);
  return (
    <Button variant="ghost" size="sm" onClick={() => onOpen(userId)} className="min-h-9 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case">
      {profile?.fullName ?? 'Mentor'} · desde {fmt(joinedAt)}
    </Button>
  );
}

interface ProjectFollowUpModalProps {
  projectId: string | null;
  focusStageId?: string | null;
  onOpenChange: (open: boolean) => void;
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

export function ProjectFollowUpModal({ projectId, focusStageId, onOpenChange, onFeedback }: ProjectFollowUpModalProps) {
  const mentoring = useProjectMentoring(projectId);
  const [profileId, setProfileId] = useState<string | null>(null);
  const data = mentoring.data;
  const focusStage = Boolean(data?.stages.some((stage) => stage.id === focusStageId));
  useFocusTeacherRecord(focusStage ? `mentor-stage-${focusStageId}` : null);

  const run = async (action: () => Promise<void>, ok: string) => {
    try {
      await action();
      onFeedback('success', ok);
    } catch (error) {
      onFeedback('error', error instanceof Error ? error.message : 'Ocurrió un error.');
    }
  };

  const section = 'text-[length:var(--text-sm)] font-bold text-[var(--text-primary)] inline-flex items-center gap-2';

  return (
    <Modal open={Boolean(projectId)} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[720px] p-0" data-testid="project-follow-up">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">Seguimiento del proyecto</ModalTitle>
          <ModalDescription className="flex flex-wrap items-center gap-2 text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            {data ? <>{data.projectName} <ProjectStatusBadge status={data.status} size="sm" /></> : 'Mentores, hitos y feedback del equipo.'}
          </ModalDescription>
        </ModalHeader>

        <div className="max-h-[64vh] space-y-[var(--space-6)] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
          {mentoring.isLoading ? (
            <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : mentoring.error ? (
            <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--color-danger)]">{mentoring.error}</p>
          ) : data && (
            <>
              <section>
                <h3 className={section}><GraduationCap size={16} aria-hidden="true" /> Mentores ({data.mentors.length})</h3>
                {data.mentors.length === 0 ? <p className="mt-2 text-[length:var(--text-sm)] text-[var(--text-muted)]">Aún no hay mentor asignado.</p> : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {data.mentors.map((m) => (
                      <li key={m.id}><MentorChip userId={m.userId} joinedAt={m.joinedAt} onOpen={setProfileId} /></li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h3 className={section}><CheckCircle2 size={16} aria-hidden="true" /> Hitos ({data.stages.filter((s) => s.completed).length}/{data.stages.length})</h3>
                <ul className="mt-2 flex flex-col divide-y divide-[var(--border-subtle)]">
                  {data.stages.length === 0 && <li className="py-2 text-[length:var(--text-sm)] text-[var(--text-muted)]">El proyecto no tiene hitos en su cronograma.</li>}
                  {data.stages.map((stage) => (
                    <li
                      key={stage.id}
                      id={`mentor-stage-${stage.id}`}
                      tabIndex={stage.id === focusStageId ? -1 : undefined}
                      className={cn(
                        'flex items-center gap-[var(--space-3)] py-[var(--space-3)]',
                        stage.id === focusStageId && 'rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] px-[var(--space-2)]',
                      )}
                    >
                      {stage.completed ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-success)]" aria-label="Completado" /> : <Circle size={18} className="shrink-0 text-[var(--text-muted)]" aria-label="Pendiente" />}
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{stage.name}</p>
                        <p className="text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]">
                          {fmt(stage.startDate)} – {fmt(stage.endDate)}{stage.completed ? ` · completado ${fmt(stage.completedAt)}` : ''}
                        </p>
                      </div>
                      {!stage.completed && (
                        <Button variant="ghost" size="sm" disabled={mentoring.busy === stage.id} onClick={() => void run(() => mentoring.completeStage(stage.id), `Hito "${stage.name}" completado.`)} className="min-h-9 shrink-0 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case">
                          {mentoring.busy === stage.id ? 'Guardando…' : 'Completar'}
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <MentoringFeedbackSection data={data} mentoring={mentoring} run={run} />
            </>
          )}
        </div>
        <PublicProfileModal userId={profileId} onOpenChange={(open) => { if (!open) setProfileId(null); }} />
      </ModalContent>
    </Modal>
  );
}
