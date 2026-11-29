import { ProjectSharedDocuments } from '@presentation/components/projects/ProjectSharedDocuments';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { CheckCircle2, FolderKanban } from 'lucide-react';
import { AdminEmptyState } from '@presentation/components/admin/AdminEmptyState';
import { ProjectStatusBadge } from '@presentation/components/admin/AdminStatusBadge';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { MentoringFeedbackSection } from '@presentation/components/projects/MentoringFeedbackSection';
import { ProjectMentoringMilestones } from '@presentation/components/projects/ProjectMentoringMilestones';
import { ProjectMentorList } from '@presentation/components/projects/ProjectMentorList';
import { MentorProjectCover } from '@presentation/components/teacher/MentorProjectCover';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useProjectMentoring } from '@presentation/hooks/projects/useProjectMentoring';
import { useMentorProjects } from '@presentation/hooks/teacher/useMentorOverview';
import { parseTeacherRecordId, useFocusTeacherRecord, useTeacherRecordLink } from '@presentation/hooks/teacher/useTeacherRecordLink';

const projectListPath = '/teacher/projects';
const titleId = 'mentor-project-heading';
const panelSurface = 'mentor-surface min-w-0 border border-[var(--border-default)] transition-none';
const panelPadding = 'p-[var(--space-4)] sm:p-[var(--space-5)] lg:p-[var(--space-6)]';
const panelClass = `${panelSurface} ${panelPadding}`;
const headingClass = 'text-[length:var(--text-xl)] font-bold';

function focusFeedbackInput(input: HTMLTextAreaElement | null) {
  if (!input) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  input.focus({ preventScroll: true });
  input.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'center', inline: 'nearest' });
}

function FollowUpPage({ projectId, stageId }: { projectId: string | null; stageId: string | null }) {
  const mentoring = useProjectMentoring(projectId);
  const { projects } = useMentorProjects();
  const isNarrow = useMediaQuery({ maxWidth: 767 });
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const data = mentoring.data;
  const teamName = projects.find((item) => item.projectId === projectId)?.teamName;
  const focusedStage = data?.stages.find((stage) => stage.id === stageId);

  useFocusTeacherRecord(data ? focusedStage ? `mentor-stage-${focusedStage.id}` : titleId : null);
  useEffect(() => {
    if (composerOpen) focusFeedbackInput(input.current);
  }, [composerOpen]);

  async function run(action: () => Promise<void>, message: string) {
    setNotice(null);
    try {
      await action();
      setNotice({ type: 'success', message });
    } catch (error) {
      setNotice({ type: 'error', message: error instanceof Error ? error.message : 'Ocurrió un error.' });
    }
  }

  return (
    <PageWrapper
      animateEntrance={false}
      className="mentor-follow-up min-h-full max-w-none bg-[var(--sidebar-bg)]"
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Mis proyectos asesorados', href: projectListPath },
        { label: 'Seguimiento', active: true },
      ]}
    >
      {notice && <FeedbackAlert {...notice} onDismiss={() => setNotice(null)} />}

      {mentoring.isLoading ? (
        <div role="status" aria-label="Cargando seguimiento" className="space-y-[var(--space-5)]">
          <Skeleton aria-hidden="true" className="h-36 w-full motion-reduce:animate-none" />
          <Skeleton aria-hidden="true" className="h-48 w-full motion-reduce:animate-none" />
        </div>
      ) : mentoring.error || !data ? (
        <AdminEmptyState
          icon={<FolderKanban size={26} />}
          title="Seguimiento no disponible"
          description={mentoring.error ?? 'Ese proyecto no está disponible para seguimiento.'}
        />
      ) : (
        <>
          <header>
            <Card className={`${panelSurface} grid overflow-hidden p-0 md:min-h-48 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]`}>
              <MentorProjectCover projectId={data.projectId} className="aspect-[2.3/1] md:aspect-auto" />
              <div className={`${panelPadding} flex min-w-0 flex-col justify-center gap-[var(--space-4)] md:flex-row md:flex-wrap md:items-center`}>
                <div className="min-w-0 md:flex-[1_1_12rem]">
                  <h1 id={titleId} tabIndex={-1} className="break-words text-[length:var(--text-2xl)] font-bold leading-tight tracking-[var(--tracking-tight)] lg:text-[length:var(--text-3xl)]">
                    {data.projectName}
                  </h1>
                  {teamName && <p className="mt-[var(--space-1)] break-words text-base text-[var(--text-secondary)]">{teamName}</p>}
                  <ProjectStatusBadge status={data.status} className="mentor-project-status mt-[var(--space-3)] max-w-full normal-case tracking-normal" />
                </div>
                {mentoring.isMentor && (
                  <Button
                    type="button"
                    variant="navy"
                    fullWidth={isNarrow || isMobileOnly}
                    className="mentor-raised-action mentor-raised-action--navy h-11 shrink-0 px-[var(--space-5)] font-semibold normal-case tracking-normal hover:brightness-110 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-500)] md:ms-auto"
                    aria-expanded={composerOpen}
                    aria-controls={composerOpen ? 'mentoring-feedback-composer' : undefined}
                    onClick={() => composerOpen ? focusFeedbackInput(input.current) : setComposerOpen(true)}
                  >
                    Nuevo feedback
                  </Button>
                )}
              </div>
            </Card>
          </header>

          <div className="grid gap-[var(--space-5)] lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <Card className={panelClass}>
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-2)] border-b border-[var(--border-default)] pb-[var(--space-3)]">
                <h2 className={headingClass}>Hitos</h2>
                {data.stages.length > 0 && (
                  <p className="inline-flex items-center gap-[var(--space-2)] text-sm font-semibold">
                    <CheckCircle2 size={17} className="text-[var(--color-success)]" aria-hidden="true" />
                    {data.stages.filter((stage) => stage.completed).length} de {data.stages.length} {data.stages.length === 1 ? 'completado' : 'completados'}
                  </p>
                )}
              </div>
              <ProjectMentoringMilestones
                stages={data.stages}
                focusStageId={focusedStage?.id}
                busy={mentoring.busy}
                onComplete={(stage) => void run(() => mentoring.completeStage(stage.id), `Hito "${stage.name}" completado.`)}
                layout="timeline"
              />
            </Card>
            <Card className={panelClass}>
              <h2 className={`${headingClass} border-b border-[var(--border-default)] pb-[var(--space-3)]`}>Mentores</h2>
              <ProjectMentorList mentors={data.mentors} layout="profile" />
            </Card>
          </div>

          <Card className={panelClass}>
            <ProjectSharedDocuments projectId={data.projectId} />
            <MentoringFeedbackSection data={data} mentoring={mentoring} run={run} pageLayout={{ composerOpen, inputRef: input }} />
          </Card>
        </>
      )}
    </PageWrapper>
  );
}

export function TeacherProjectFollowUpPage() {
  const params = useParams();
  const projectId = parseTeacherRecordId(params.projectId);
  const stageId = useTeacherRecordLink('stageId');
  return <FollowUpPage key={projectId} projectId={projectId} stageId={stageId} />;
}
