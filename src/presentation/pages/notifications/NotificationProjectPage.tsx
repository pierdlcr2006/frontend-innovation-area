import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { AdminProjectDetail } from '@domain';
import { container } from '@infrastructure/di/container';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Card } from '@presentation/components/ui/Card';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';

export function NotificationProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<AdminProjectDetail>();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    const controller = new AbortController();
    setProject(undefined);
    setError(false);
    void container.projects.getById.execute(projectId, controller.signal).then((detail) => {
      if (!controller.signal.aborted) setProject(detail);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [projectId]);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Notificaciones', href: '/notifications' }, { label: 'Proyecto', active: true }]}>
      {error && <FeedbackAlert type="error" message="Este proyecto no está disponible para tu cuenta." />}
      {!error && !project && <Loading message="Cargando proyecto…" />}
      {project && (
        <Card className="max-w-2xl space-y-4">
          <h1 className="text-xl font-bold">{project.name}</h1>
          {(project.description || project.executiveSummary) && <p className="whitespace-pre-wrap break-words">{project.description || project.executiveSummary}</p>}
          {!!project.stages.length && <div>
            <h2 className="font-semibold">Hitos</h2>
            <ul className="mt-2 space-y-2">
              {project.stages.map(stage => <li key={stage.id}>{stage.name} · {stage.completed ? 'Completado' : 'Pendiente'}</li>)}
            </ul>
          </div>}
        </Card>
      )}
    </PageWrapper>
  );
}
