import { ProjectSharedDocuments } from '@presentation/components/projects/ProjectSharedDocuments';
import { CheckCircle2, GraduationCap } from 'lucide-react';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { ProjectStatusBadge } from '../admin/AdminStatusBadge';
import { MentoringFeedbackSection } from './MentoringFeedbackSection';
import { ProjectMentoringMilestones } from './ProjectMentoringMilestones';
import { ProjectMentorList } from './ProjectMentorList';
import { useProjectMentoring } from '../../hooks/projects/useProjectMentoring';
import { useFocusTeacherRecord } from '@presentation/hooks/teacher/useTeacherRecordLink';

interface ProjectFollowUpModalProps {
  projectId: string | null;
  focusStageId?: string | null;
  onOpenChange: (open: boolean) => void;
  onFeedback: (type: 'success' | 'error', message: string) => void;
}

export function ProjectFollowUpModal({ projectId, focusStageId, onOpenChange, onFeedback }: ProjectFollowUpModalProps) {
  const mentoring = useProjectMentoring(projectId);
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
                <ProjectMentorList mentors={data.mentors} />
              </section>

              <section>
                <h3 className={section}><CheckCircle2 size={16} aria-hidden="true" /> Hitos ({data.stages.filter((s) => s.completed).length}/{data.stages.length})</h3>
                <ProjectMentoringMilestones
                  stages={data.stages}
                  focusStageId={focusStageId}
                  busy={mentoring.busy}
                  onComplete={(stage) => void run(() => mentoring.completeStage(stage.id), `Hito "${stage.name}" completado.`)}
                />
              </section>

              <ProjectSharedDocuments projectId={data.projectId} />
              <MentoringFeedbackSection data={data} mentoring={mentoring} run={run} />
            </>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
