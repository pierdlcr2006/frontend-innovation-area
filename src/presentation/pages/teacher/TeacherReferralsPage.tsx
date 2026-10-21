import { FileText } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { ApplicationStatusBadge } from '../../components/admin/AdminStatusBadge';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { useMyReferrals } from '../../hooks/teacher/useMyReferrals';

export function TeacherReferralsPage() {
  const { referrals, isLoading, error } = useMyReferrals();

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Proyectos referidos', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-4)] pb-12" stagger={0.05}>
        {error && <FeedbackAlert type="error" message={error} />}
        {isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[88px] w-full" />)
        ) : referrals.length === 0 ? (
          <AdminEmptyState icon={<FileText size={30} />} title="Sin proyectos referidos" description="Los proyectos que refieras a una convocatoria aparecerán aquí con su estado de evaluación." />
        ) : (
          referrals.map((item) => (
            <Card key={item.id} className="flex flex-col gap-[var(--space-2)] border border-[var(--border-subtle)] sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="break-words text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{item.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{[item.eventName, item.callTitle].filter(Boolean).join(' · ') || 'Convocatoria'}</p>
              </div>
              <ApplicationStatusBadge status={item.status} />
            </Card>
          ))
        )}
      </StaggerList>
    </PageWrapper>
  );
}
