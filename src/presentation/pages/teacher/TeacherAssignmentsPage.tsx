import { useState } from 'react';
import { UserCheck } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { MentorAssignmentStatusBadge } from '../../components/admin/AdminStatusBadge';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { formatDateTime } from '../../components/teacher/teacherFormat';
import { useMentorAssignments } from '../../hooks/teacher/useMentorAssignments';
import { useFocusTeacherRecord, useTeacherRecordLink } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';

export function TeacherAssignmentsPage() {
  const { assignments, isLoading, error, busyId, respond } = useMentorAssignments();
  const linkedId = useTeacherRecordLink('assignmentId');
  const linkedAssignment = assignments.some((item) => item.id === linkedId);
  useFocusTeacherRecord(linkedAssignment ? `mentor-assignment-${linkedId}` : null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const answer = async (projectId: string, accept: boolean) => {
    try {
      setFeedback({ type: 'success', message: await respond(projectId, accept) });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo responder.' });
    }
  };

  const issue = error ?? (!isLoading && linkedId && !linkedAssignment ? 'Esa invitación ya no está disponible.' : null);
  const alert = feedback ?? (issue ? { type: 'error' as const, message: issue } : null);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Asignaciones', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-4)] pb-12" stagger={0.05}>
        {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
        {isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[96px] w-full" />)
        ) : assignments.length === 0 ? (
          <AdminEmptyState icon={<UserCheck size={30} />} title="Sin asignaciones" description="Cuando un administrador te asigne como mentor de un proyecto, podrás aceptarlo o rechazarlo desde aquí." />
        ) : (
          assignments.map((item) => {
            const pending = String(item.status).toUpperCase() === 'PENDING';
            return (
              <Card
                key={item.id}
                id={`mentor-assignment-${item.id}`}
                tabIndex={item.id === linkedId ? -1 : undefined}
                className={cn('flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)] sm:flex-row sm:items-center sm:justify-between',
                  item.id === linkedId && 'border-[var(--border-brand)]')}
              >
                <div className="min-w-0">
                  <p className="break-words text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{item.projectName}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">Asignado el {formatDateTime(item.assignedAt)}</p>
                  <MentorAssignmentStatusBadge status={item.status} className="mt-[var(--space-2)]" />
                </div>
                {pending && (
                  <div className="flex gap-[var(--space-2)]">
                    <Button variant="outlined" className="min-h-11" disabled={busyId === item.projectId} onClick={() => answer(item.projectId, false)}>Rechazar</Button>
                    <Button variant="navy" className="min-h-11" disabled={busyId === item.projectId} onClick={() => answer(item.projectId, true)}>Aceptar</Button>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </StaggerList>
    </PageWrapper>
  );
}
