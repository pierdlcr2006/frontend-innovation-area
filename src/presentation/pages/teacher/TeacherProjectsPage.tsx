import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { ProjectStatusBadge } from '../../components/admin/AdminStatusBadge';
import { ProjectFollowUpModal } from '../../components/projects/ProjectFollowUpModal';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { formatDate } from '../../components/teacher/teacherFormat';
import { useMentorProjects } from '../../hooks/teacher/useMentorOverview';
import { readTeacherRecordId } from '@presentation/hooks/teacher/useTeacherRecordLink';

export function TeacherProjectsPage() {
  const { projects, isLoading, error } = useMentorProjects();
  const [followUpId, setFollowUpId] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const linkedProjectId = readTeacherRecordId(params, 'projectId');
  const linkedStageId = readTeacherRecordId(params, 'stageId');
  const linkedProject = projects.find((project) => project.projectId === linkedProjectId);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const unavailable = !isLoading && linkedProjectId && !linkedProject ? 'Ese proyecto ya no está entre tus mentorías activas.' : null;
  const issue = error ?? unavailable;
  const alert = feedback ?? (issue ? { type: 'error' as const, message: issue } : null);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mis proyectos asesorados', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-4)] pb-12" stagger={0.05}>
        {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            {Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-[220px] w-full" />)}
          </div>
        ) : projects.length === 0 ? (
          <AdminEmptyState icon={<FolderKanban size={30} />} title="Aún no asesoras proyectos" description="Los proyectos aparecen aquí cuando aceptas una asignación de mentoría." />
        ) : (
          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            {projects.map((project) => (
              <Card key={project.projectId} className="flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)]">
                <div className="flex items-start justify-between gap-[var(--space-3)]">
                  <div className="min-w-0">
                    <h2 className="break-words text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{project.projectName}</h2>
                    {project.teamName && <p className="text-xs text-[var(--text-muted)]">Equipo {project.teamName}</p>}
                  </div>
                  <ProjectStatusBadge status={project.status} />
                </div>
                <ProgressBar value={project.completedPercentage} showLabel />
                <p className="text-xs text-[var(--text-secondary)]">
                  {project.completedStages}/{project.totalStages} etapas · {project.overdueStages} vencidas · próxima entrega {formatDate(project.nextDueDate)}
                </p>
                {project.lastFeedback && <p className="break-words text-xs italic text-[var(--text-muted)]">“{project.lastFeedback}”</p>}
                <Button variant="navy" className="mt-auto min-h-11 self-start" onClick={() => setFollowUpId(project.projectId)}>Seguimiento</Button>
              </Card>
            ))}
          </div>
        )}
      </StaggerList>
      <ProjectFollowUpModal
        projectId={followUpId ?? linkedProject?.projectId ?? null}
        focusStageId={linkedProject && !followUpId ? linkedStageId : null}
        onOpenChange={(open) => {
          if (open) return;
          setFollowUpId(null);
          if (linkedProjectId) setParams({}, { replace: true });
        }}
        onFeedback={(type, message) => setFeedback({ type, message })}
      />
    </PageWrapper>
  );
}
