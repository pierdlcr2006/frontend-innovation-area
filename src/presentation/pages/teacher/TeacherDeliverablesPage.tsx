import { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { DeliverableStatusBadge } from '../../components/admin/AdminStatusBadge';
import { EvaluateDeliverableModal } from '../../components/teacher/EvaluateDeliverableModal';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { formatDate, formatDateTime } from '../../components/teacher/teacherFormat';
import { useMentorProjects } from '../../hooks/teacher/useMentorOverview';
import { useProjectDeliverables } from '../../hooks/teacher/useProjectDeliverables';
import type { ProjectDeliverable } from '@domain';

export function TeacherDeliverablesPage() {
  const { projects, isLoading: loadingProjects } = useMentorProjects();
  const [selected, setSelected] = useState('');
  const projectId = selected || projects[0]?.projectId || null;
  const { deliverables, isLoading, error, busy, evaluate } = useProjectDeliverables(projectId);
  const [evaluating, setEvaluating] = useState<ProjectDeliverable | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const alert = feedback ?? (error ? { type: 'error' as const, message: error } : null);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Entregables', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-4)] pb-12" stagger={0.05}>
        {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
        {projects.length > 1 && (
          <AdminSelectField label="Proyecto" value={projectId ?? ''} options={projects.map((p) => ({ value: p.projectId, label: p.projectName }))} onChange={setSelected} />
        )}
        {loadingProjects || isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[92px] w-full" />)
        ) : !projectId || deliverables.length === 0 ? (
          <AdminEmptyState icon={<ClipboardCheck size={30} />} title="Sin entregables" description="Los entregables aparecen por cada hito del cronograma del proyecto que asesoras." />
        ) : (
          deliverables.map((item) => (
            <Card key={item.id} className="flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)] sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="break-words text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{item.stageName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Fecha límite {formatDate(item.dueDate)}{item.submittedAt ? ` · entregado ${formatDateTime(item.submittedAt)}` : ''}{item.revision > 0 ? ` · revisión ${item.revision}` : ''}
                </p>
                {item.fileName && <p className="break-all text-xs text-[var(--text-secondary)]">{item.fileName}</p>}
                {item.latestEvaluation && <p className="text-xs font-semibold text-[var(--text-primary)]">Nota: {item.latestEvaluation.totalScore}</p>}
                <DeliverableStatusBadge status={item.status} className="mt-[var(--space-2)]" />
              </div>
              {item.status === 'SUBMITTED' && (
                <Button variant="navy" className="min-h-11" onClick={() => setEvaluating(item)}>Evaluar</Button>
              )}
            </Card>
          ))
        )}
      </StaggerList>
      <EvaluateDeliverableModal
        deliverable={evaluating}
        isSaving={busy}
        onOpenChange={(open) => { if (!open) setEvaluating(null); }}
        onSubmit={async (id, payload) => {
          await evaluate(id, payload);
          setEvaluating(null);
          setFeedback({ type: 'success', message: 'Evaluación registrada.' });
        }}
      />
    </PageWrapper>
  );
}
