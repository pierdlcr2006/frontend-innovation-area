import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarClock, ClipboardCheck, FolderKanban } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminMetricCard } from '../../components/admin/AdminMetricCard';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { formatDate } from '../../components/teacher/teacherFormat';
import { useMentorDashboard } from '../../hooks/teacher/useMentorOverview';
import { useMentorAlerts } from '../../hooks/teacher/useMentorAlerts';
import { alertSeverityMeta, alertTypeLabel } from '../../components/teacher/mentorAlertMeta';
import { Badge } from '../../components/ui/Badge';

const listTitle = 'text-[length:var(--text-sm)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';

export function TeacherDashboardPage() {
  const navigate = useNavigate();
  const { dashboard, isLoading, error } = useMentorDashboard();
  const mentorAlerts = useMentorAlerts();

  // Las métricas que el backend no calcula llegan en null: no se muestran como 0.
  const metrics = dashboard
    ? [
        { label: 'Proyectos activos', value: dashboard.activeProjects, detail: 'Con mentoría aceptada', icon: <FolderKanban size={24} /> },
        { label: 'Entregas próximas', value: dashboard.upcomingDeliveries.length, detail: 'Proyectos con etapas por vencer', icon: <CalendarClock size={24} /> },
        { label: 'Alertas de seguimiento', value: mentorAlerts.alerts.length, detail: 'Proyectos que requieren atención', icon: <AlertTriangle size={24} /> },
        ...(dashboard.upcomingSessions != null
          ? [{ label: 'Sesiones próximas', value: dashboard.upcomingSessions, detail: 'Asesorías programadas', icon: <CalendarClock size={24} /> }]
          : []),
        ...(dashboard.pendingEvaluations != null
          ? [{ label: 'Evaluaciones pendientes', value: dashboard.pendingEvaluations, detail: 'Entregables por evaluar', icon: <ClipboardCheck size={24} /> }]
          : []),
      ]
    : [];

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-6)] pb-12" stagger={0.06}>
        {error && <FeedbackAlert type="error" message={error} />}

        <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[120px] w-full" />)
            : metrics.map((metric) => <AdminMetricCard key={metric.label} {...metric} />)}
        </div>

        <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-2">
          <Card className="flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)]">
            <h2 className={listTitle}>Próximas entregas</h2>
            {isLoading ? <Skeleton className="h-24 w-full" /> : dashboard?.upcomingDeliveries.length ? (
              dashboard.upcomingDeliveries.map((item) => (
                <div key={item.projectId} className="flex items-center justify-between gap-[var(--space-3)] border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
                  <div className="min-w-0">
                    <p className="break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{item.projectName}</p>
                    <p className="text-xs text-[var(--text-muted)]">{item.upcomingStages} etapa(s) por vencer</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[var(--text-secondary)]">{formatDate(item.nextDueDate)}</span>
                </div>
              ))
            ) : (
              <AdminEmptyState icon={<CalendarClock size={28} />} title="Sin entregas próximas" description="Cuando una etapa se acerque a su fecha límite aparecerá aquí." minHeightClassName="min-h-[160px]" />
            )}
          </Card>

          <Card className="flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)]">
            <h2 className={listTitle}>Alertas de seguimiento</h2>
            {mentorAlerts.isLoading ? <Skeleton className="h-24 w-full" /> : mentorAlerts.alerts.length ? (
              mentorAlerts.alerts.map((item) => {
                const severity = alertSeverityMeta(item.severity);
                return (
                  <div key={`${item.projectId}-${item.type}`} className="flex items-start justify-between gap-[var(--space-3)] border-t border-[var(--border-subtle)] pt-[var(--space-3)]">
                    <div className="min-w-0">
                      <p className="break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">{item.projectName}</p>
                      <p className="break-words text-xs text-[var(--text-muted)]">{alertTypeLabel(item.type)} · {item.days} día(s)</p>
                    </div>
                    <Badge variant={severity.variant} appearance="soft">{severity.label}</Badge>
                  </div>
                );
              })
            ) : (
              <AdminEmptyState icon={<AlertTriangle size={28} />} title="Sin alertas" description="Tus proyectos están al día en hitos, avances y feedback." minHeightClassName="min-h-[160px]" />
            )}
          </Card>
        </div>

        <div className="flex flex-wrap gap-[var(--space-3)]">
          <Button variant="navy" onClick={() => navigate('/teacher/projects')}>Ver mis proyectos</Button>
          <Button variant="outlined" onClick={() => navigate('/teacher/assignments')}>Revisar asignaciones</Button>
        </div>
      </StaggerList>
    </PageWrapper>
  );
}
