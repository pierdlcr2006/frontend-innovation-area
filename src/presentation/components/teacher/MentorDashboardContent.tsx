import { ArrowRight, CalendarClock, CalendarX2, ClipboardCheck, Mail, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isMobileOnly } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import { AdminDataTable, type AdminDataTableColumn } from '@presentation/components/admin/AdminTable';
import { Card } from '@presentation/components/ui/Card';
import { useMentorDashboardCover } from '@presentation/hooks/teacher/useMentorOverview';
import { teacherProjectFollowUpPath } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';
import type { MentorDashboardMilestone, MentorDashboardWork } from '@domain';
import { formatDate, formatMentorOverdue, formatMentorSessionTime, formatMentorSubmission } from './teacherFormat';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brand-500)]';

type DashboardLinkProps = {
  to: string;
  label: string;
  variant?: 'primary' | 'outline' | 'inverse' | 'text';
  accessibleLabel?: string;
};

function DashboardLink({ to, label, variant = 'outline', accessibleLabel }: DashboardLinkProps) {
  return (
    <Link
      to={to}
      aria-label={accessibleLabel}
      className={cn(
        'inline-flex min-h-11 w-fit items-center gap-[var(--space-2)] text-[length:var(--text-sm)] font-semibold',
        focus,
        variant === 'text'
          ? 'text-[var(--text-primary)] hover:underline'
          : 'mentor-raised-action border px-[var(--space-4)]',
        variant === 'primary' && 'mentor-raised-action--navy border-[var(--color-brand-500)] bg-[var(--color-brand-500)] text-[var(--text-inverse)] hover:bg-[var(--color-brand-600)]',
        variant === 'outline' && 'border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]',
        variant === 'inverse' && 'border-[var(--surface-base)] bg-[var(--surface-base)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] focus-visible:outline-[var(--text-inverse)]',
      )}
    >
      {label} <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

const modalityLabels: Record<string, string> = { ONLINE: 'Virtual', IN_PERSON: 'Presencial', HYBRID: 'Híbrida' };

function UpcomingSession({ session }: { session: MentorDashboardWork['nextSession'] }) {
  const cover = useMentorDashboardCover(session?.projectId);

  return (
    <Card className={cn(
      'mentor-surface--featured overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-brand-500)] p-0 text-[var(--text-inverse)] transition-none',
      cover && 'grid md:grid-cols-[1.1fr_1fr]',
    )}>
      <div className="flex min-w-0 flex-col items-start justify-center gap-[var(--space-3)] px-[var(--space-6)] py-[var(--space-6)] lg:px-[var(--space-8)] lg:py-[var(--space-8)]">
        <p className="inline-flex items-center gap-[var(--space-3)] text-[length:var(--text-sm)] font-semibold">
          <CalendarClock size={24} aria-hidden="true" /> {session ? 'Próxima asesoría' : 'Agenda de mentoría'}
        </p>
        <h2 className="max-w-full break-words text-[length:var(--text-2xl)] font-bold tracking-[var(--tracking-tight)] lg:text-[length:var(--text-3xl)]">
          {session?.projectName ?? 'Sin asesorías programadas'}
        </h2>
        {session && (
          <p className="text-[length:var(--text-sm)] text-[var(--text-inverse)]/90 lg:text-[length:var(--text-base)]">
            <time dateTime={session.startsAt}>{formatMentorSessionTime(session.startsAt)}</time>
            {modalityLabels[session.modality] && ` · ${modalityLabels[session.modality]}`}
          </p>
        )}
        <div className="mt-[var(--space-2)]">
          <DashboardLink
            to={session ? `/teacher/sessions?sessionId=${session.id}` : '/teacher/sessions'}
            label={session ? 'Ver sesión' : 'Ver sesiones'}
            variant="inverse"
          />
        </div>
      </div>
      {cover && (
        <div className="relative aspect-[2.3/1] overflow-hidden md:aspect-auto">
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      )}
    </Card>
  );
}

type MentoringAction = Omit<DashboardLinkProps, 'label'> & {
  kind: string;
  title: string;
  context: string;
  detail?: string;
  urgency?: boolean;
  action: string;
  icon: LucideIcon;
};

function MentoringActionCard({ item }: { item: MentoringAction }) {
  const Icon = item.icon;

  return (
    <Card className="mentor-surface mentor-dashboard-secondary flex min-w-0 flex-col items-start gap-[var(--space-3)] rounded-[var(--radius-lg)] border border-[var(--border-default)] p-[var(--space-5)] transition-none">
      <h3 className="flex items-center gap-[var(--space-3)] text-[length:var(--text-sm)] font-semibold">
        <Icon size={21} className="shrink-0" aria-hidden="true" />
        {item.kind}
      </h3>
      <div className="min-w-0">
        <p className="break-words text-[length:var(--text-base)] font-bold">{item.title}</p>
        <p className="mt-[var(--space-1)] break-words text-[length:var(--text-sm)] text-[var(--text-secondary)]">
          {item.context}
          {item.detail && (
            <> · <span className={item.urgency ? 'font-medium text-[var(--btn-danger-hover)]' : undefined}>{item.detail}</span></>
          )}
        </p>
      </div>
      <div className="mt-auto pt-[var(--space-1)]">
        <DashboardLink to={item.to} label={item.action} variant={item.variant} />
      </div>
    </Card>
  );
}

const milestoneLink = (item: MentorDashboardMilestone) => teacherProjectFollowUpPath(item.projectId, item.id);

function MilestoneLink({ item }: { item: MentorDashboardMilestone }) {
  return <DashboardLink to={milestoneLink(item)} label="Ver hito" variant="text" accessibleLabel={`Ver hito: ${item.stageName}`} />;
}

const milestoneColumns: AdminDataTableColumn<MentorDashboardMilestone>[] = [
  { key: 'stage', header: 'Hito', cellClassName: 'min-w-0 break-words font-semibold', render: (item) => item.stageName },
  { key: 'project', header: 'Proyecto', cellClassName: 'min-w-0 break-words text-[var(--text-secondary)]', render: (item) => item.projectName },
  { key: 'due', header: 'Fecha límite', cellClassName: 'tabular-nums', render: (item) => <time dateTime={item.dueDate}>{formatDate(item.dueDate)}</time> },
  { key: 'action', header: 'Acción', render: (item) => <MilestoneLink item={item} /> },
];

function UpcomingMilestones({ items }: { items: MentorDashboardMilestone[] }) {
  const narrow = useMediaQuery({ maxWidth: 767 });
  const heading = (
    <h2 className="px-[var(--space-5)] py-[var(--space-4)] text-[length:var(--text-lg)] font-bold lg:px-[var(--space-6)]">
      Próximas entregas
    </h2>
  );

  if (items.length === 0) {
    return (
      <Card className="mentor-surface mentor-dashboard-secondary rounded-[var(--radius-lg)] border border-[var(--border-default)] p-0 transition-none">
        {heading}
        <p className="border-t border-[var(--border-subtle)] px-[var(--space-5)] py-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--text-secondary)] lg:px-[var(--space-6)]">
          No hay hitos pendientes con una fecha próxima.
        </p>
      </Card>
    );
  }

  return (
    <AdminDataTable
      items={items}
      columns={milestoneColumns}
      getRowKey={(item) => item.id}
      gridTemplateColumns="minmax(0, 1.4fr) minmax(0, 1.2fr) minmax(8rem, 0.8fr) minmax(6rem, 0.6fr)"
      appearance="neutral"
      heading={heading}
      tableLabel="Próximas entregas"
      isCompact={narrow || isMobileOnly}
      cardClassName="mentor-surface mentor-dashboard-secondary rounded-[var(--radius-lg)] transition-none"
      rowClassName="text-[length:var(--text-sm)]"
      compactClassName="mentor-surface mentor-dashboard-secondary gap-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)]"
      compactGridClassName="gap-0 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]"
      renderCompactItem={(item) => (
        <div className="min-w-0 px-[var(--space-5)] pt-[var(--space-3)]">
          <p className="break-words font-semibold">{item.stageName}</p>
          <p className="mt-[var(--space-1)] break-words text-[length:var(--text-sm)] text-[var(--text-secondary)]">{item.projectName}</p>
          <div className="mt-[var(--space-1)] flex flex-wrap items-center justify-between gap-x-[var(--space-4)] text-[length:var(--text-sm)]">
            <time dateTime={item.dueDate}>Vence el {formatDate(item.dueDate)}</time>
            <MilestoneLink item={item} />
          </div>
        </div>
      )}
    />
  );
}

export function MentorDashboardContent({ work }: { work: MentorDashboardWork }) {
  const { nextSession, pendingEvaluation, pendingInvitation, overdueMilestone, upcomingMilestones } = work;
  const actions: MentoringAction[] = [];

  if (pendingEvaluation) {
    actions.push({
      kind: 'Evaluar entrega',
      title: pendingEvaluation.stageName,
      context: pendingEvaluation.projectName,
      detail: formatMentorSubmission(pendingEvaluation.submittedAt),
      action: 'Abrir evaluación',
      to: `/teacher/deliverables?projectId=${pendingEvaluation.projectId}&deliverableId=${pendingEvaluation.id}`,
      icon: ClipboardCheck,
      variant: 'primary',
    });
  }
  if (pendingInvitation) {
    actions.push({
      kind: 'Responder invitación',
      title: pendingInvitation.projectName,
      context: 'Invitación de mentoría pendiente',
      action: 'Ver invitación',
      to: `/teacher/assignments?assignmentId=${pendingInvitation.id}`,
      icon: Mail,
    });
  }
  if (overdueMilestone) {
    actions.push({
      kind: 'Revisar hito vencido',
      title: overdueMilestone.stageName,
      context: overdueMilestone.projectName,
      detail: formatMentorOverdue(overdueMilestone.dueDate),
      urgency: true,
      action: 'Ver seguimiento',
      to: milestoneLink(overdueMilestone),
      icon: CalendarX2,
    });
  }

  return (
    <>
      <UpcomingSession session={nextSession} />
      {actions.length > 0 && (
        <section aria-labelledby="mentor-pending-title" className="space-y-[var(--space-4)]">
          <h2 id="mentor-pending-title" className="text-[length:var(--text-xl)] font-bold tracking-[var(--tracking-tight)]">
            Pendientes de mentoría
          </h2>
          <div className="grid gap-[var(--space-4)] sm:grid-cols-2 xl:grid-cols-3">
            {actions.map((item) => <MentoringActionCard key={item.kind} item={item} />)}
          </div>
        </section>
      )}
      <UpcomingMilestones items={upcomingMilestones} />
    </>
  );
}
