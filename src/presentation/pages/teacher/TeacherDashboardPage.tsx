import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { MentorDashboardContent } from '@presentation/components/teacher/MentorDashboardContent';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { useMentorDashboard } from '@presentation/hooks/teacher/useMentorOverview';

export function TeacherDashboardPage() {
  const { dashboard, isLoading, error, reload } = useMentorDashboard();

  return (
    <PageWrapper fullWidth animateEntrance={false} className="min-h-full bg-[var(--sidebar-bg)]" breadcrumbs={[{ label: 'Dashboard', active: true }]}>
      <div className="mx-auto flex max-w-[1400px] flex-col gap-[var(--space-6)] px-[var(--space-4)] py-[var(--space-5)] md:px-[var(--space-6)] lg:px-[var(--space-8)] lg:py-[var(--space-8)]">
        <h1 className="sr-only">Dashboard docente</h1>
        {isLoading ? (
          <div role="status" className="space-y-[var(--space-6)]">
            <span className="sr-only">Cargando dashboard</span>
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : error ? (
          <Card role="alert" className="flex flex-wrap items-center justify-between gap-[var(--space-4)] border border-[var(--border-default)] shadow-none">
            <p className="text-[length:var(--text-sm)]">No se pudo cargar el dashboard.</p>
            <Button type="button" variant="outlined" className="rounded-[var(--radius-md)] normal-case tracking-normal" onClick={reload}>Reintentar</Button>
          </Card>
        ) : dashboard && (
          <MentorDashboardContent work={dashboard.work} />
        )}
      </div>
    </PageWrapper>
  );
}
