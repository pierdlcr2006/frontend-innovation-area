import { useMemo, useRef, useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { MentorSessionStatusBadge } from '../../components/admin/AdminStatusBadge';
import { ScheduleSessionModal } from '../../components/teacher/ScheduleSessionModal';
import { CloseSessionModal } from '../../components/teacher/CloseSessionModal';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { formatDateTime } from '../../components/teacher/teacherFormat';
import { useMentorSessions } from '../../hooks/teacher/useMentorSessions';
import { useMentorProjects } from '../../hooks/teacher/useMentorOverview';
import { useFocusTeacherRecord, useTeacherRecordLink } from '@presentation/hooks/teacher/useTeacherRecordLink';
import { cn } from '@shared/utils';

export function TeacherSessionsPage() {
  const sessions = useMentorSessions({});
  const linkedId = useTeacherRecordLink('sessionId');
  const linkedSession = sessions.sessions.some((item) => item.id === linkedId);
  useFocusTeacherRecord(linkedSession ? `mentor-session-${linkedId}` : null);
  const { projects } = useMentorProjects();
  const [scheduling, setScheduling] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [closing, setClosing] = useState<{ projectId: string; sessionId: string } | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<{ projectId: string; sessionId: string } | null>(null);
  const names = useMemo(() => new Map(projects.map((p) => [p.projectId, p.projectName])), [projects]);

  const run = async (action: () => Promise<unknown>, ok: string) => {
    try {
      await action();
      setFeedback({ type: 'success', message: ok });
      return true;
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Ocurrió un error.' });
      return false;
    }
  };

  const issue = sessions.error ?? (!sessions.isLoading && linkedId && !linkedSession ? 'Esa sesión ya no está disponible.' : null);
  const alert = feedback ?? (issue ? { type: 'error' as const, message: issue } : null);

  return (
    <PageWrapper
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Sesiones de asesoría', active: true }]}
      action={<Button variant="navy" className="min-h-11" onClick={() => setScheduling(true)}><Plus size={16} /> Agendar sesión</Button>}
    >
      <StaggerList className="flex flex-col gap-[var(--space-4)] pb-12" stagger={0.05}>
        {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
        {sessions.isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[110px] w-full" />)
        ) : sessions.sessions.length === 0 ? (
          <AdminEmptyState icon={<CalendarClock size={30} />} title="Sin sesiones" description="Agenda una sesión de asesoría para uno de tus proyectos." />
        ) : (
          sessions.sessions.map((s) => (
            <Card
              key={s.id}
              id={`mentor-session-${s.id}`}
              tabIndex={s.id === linkedId ? -1 : undefined}
              className={cn('flex flex-col gap-[var(--space-3)] border border-[var(--border-subtle)] sm:flex-row sm:items-center sm:justify-between',
                s.id === linkedId && 'border-[var(--border-brand)]')}
            >
              <div className="min-w-0">
                <p className="break-words text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{names.get(s.projectId) ?? 'Proyecto'}</p>
                <p className="text-xs text-[var(--text-muted)]">{formatDateTime(s.startsAt)} · {s.durationMinutes} min</p>
                <p className="mt-1 break-words text-[length:var(--text-sm)] text-[var(--text-secondary)]">{s.agenda}</p>
                <MentorSessionStatusBadge status={s.status} className="mt-[var(--space-2)]" />
              </div>
              <div className="flex flex-wrap gap-[var(--space-2)]">
                {s.status === 'SCHEDULED' && (
                  <Button variant="navy" className="min-h-11" disabled={sessions.isSaving}
                    onClick={() => { setCloseError(null); setClosing({ projectId: s.projectId, sessionId: s.id }); }}>Cerrar con acta</Button>
                )}
                {s.status === 'DONE' && !s.minutesDocumentId && (
                  <Button variant="outlined" className="min-h-11" disabled={sessions.isSaving}
                    onClick={() => { setUploadTarget({ projectId: s.projectId, sessionId: s.id }); fileInput.current?.click(); }}>Subir acta</Button>
                )}
              </div>
            </Card>
          ))
        )}
      </StaggerList>
      <input
        ref={fileInput}
        type="file"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file && uploadTarget) run(() => sessions.uploadMinutes(uploadTarget.projectId, uploadTarget.sessionId, file), 'Acta adjuntada.');
        }}
      />
      <CloseSessionModal
        open={closing !== null}
        isSaving={sessions.isSaving}
        error={closeError}
        onOpenChange={(open) => { if (!open) { setClosing(null); setCloseError(null); } }}
        onSubmit={async (minutesText, agreements) => {
          if (!closing) return;
          try {
            await sessions.update(closing.projectId, closing.sessionId, { status: 'DONE', minutesText, agreements });
            setClosing(null);
            setFeedback({ type: 'success', message: 'Sesión cerrada con su acta.' });
          } catch (err) {
            setCloseError(err instanceof Error ? err.message : 'No se pudo cerrar la sesión.');
          }
        }}
      />
      <ScheduleSessionModal
        open={scheduling}
        projects={projects}
        isSaving={sessions.isSaving}
        error={scheduleError}
        onOpenChange={(open) => { setScheduling(open); setScheduleError(null); }}
        onSubmit={async (projectId, payload) => {
          try {
            await sessions.schedule(projectId, payload);
            setScheduling(false);
            setFeedback({ type: 'success', message: 'Sesión agendada.' });
          } catch (err) {
            setScheduleError(err instanceof Error ? err.message : 'No se pudo agendar la sesión.');
          }
        }}
      />
    </PageWrapper>
  );
}
