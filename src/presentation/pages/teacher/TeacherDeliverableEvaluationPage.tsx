import { useNavigate, useParams } from 'react-router-dom';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { DeliverableEvaluationForm } from '@presentation/components/teacher/DeliverableEvaluationForm';
import { DeliverableDocumentPanel } from '@presentation/components/teacher/DeliverableDocumentPanel';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useMentorProjects } from '@presentation/hooks/teacher/useMentorOverview';
import { useProjectDeliverables } from '@presentation/hooks/teacher/useProjectDeliverables';
import { parseTeacherRecordId } from '@presentation/hooks/teacher/useTeacherRecordLink';

export function TeacherDeliverableEvaluationPage() {
  const params = useParams();
  const projectId = parseTeacherRecordId(params.projectId);
  const deliverableId = parseTeacherRecordId(params.deliverableId);
  const { projects, isLoading: loadingProjects } = useMentorProjects();
  const { deliverables, isLoading, error, busy, evaluate } = useProjectDeliverables(deliverableId ? projectId : null, {
    size: 1,
    containing: deliverableId ?? undefined,
  });
  const project = projects.find((item) => item.projectId === projectId);
  const deliverable = deliverables.find((item) => item.id === deliverableId);
  const navigate = useNavigate();
  const listPath = projectId && deliverableId
    ? `/teacher/deliverables?${new URLSearchParams({ projectId, deliverableId })}`
    : '/teacher/deliverables';
  const context = [project?.projectName, project?.teamName].filter(Boolean).join(' · ');

  return (
    <PageWrapper animateEntrance={false} className="min-h-full bg-[var(--sidebar-bg)]"
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Entregables', href: listPath },
        { label: 'Evaluación', active: true },
      ]}
    >
      {isLoading || loadingProjects ? (
        <Skeleton aria-label="Cargando evaluación" className="h-64 w-full" />
      ) : error || !deliverable || !project ? (
        <FeedbackAlert type="error" message={error ?? 'El entregable no está disponible.'} />
      ) : (
        <>
          <header className="grid gap-[var(--space-1)]">
            <h1 className="break-words text-[length:var(--text-2xl)] font-bold tracking-[var(--tracking-tight)] sm:text-[length:var(--text-3xl)]">{deliverable.stageName}</h1>
            <p className="text-[var(--text-secondary)]">{context}</p>
          </header>
          <DeliverableDocumentPanel key={deliverable.documentId ?? deliverable.id} deliverable={deliverable} />
          {deliverable.status === 'SUBMITTED' ? (
            <DeliverableEvaluationForm deliverable={deliverable} isSaving={busy}
              onSubmit={async (id, payload) => {
                await evaluate(id, payload);
                navigate(listPath, { replace: true, state: { evaluationRecorded: true } });
              }}
            />
          ) : <FeedbackAlert type="error" message="Este entregable ya no está pendiente de evaluación." />}
        </>
      )}
    </PageWrapper>
  );
}
