import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { MentorSessionRow } from '@domain';
import { container } from '@infrastructure/di/container';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Card } from '@presentation/components/ui/Card';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';

const dateTime = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Lima',
});
const statuses: Record<string, string> = { SCHEDULED: 'Programada', DONE: 'Realizada', CANCELLED: 'Cancelada' };
const modalities: Record<string, string> = { ONLINE: 'Virtual', IN_PERSON: 'Presencial', HYBRID: 'Híbrida' };

export function NotificationSessionPage() {
  const { sessionId } = useParams();
  const [data, setData] = useState<MentorSessionRow>();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    const controller = new AbortController();
    setData(undefined);
    setError(false);
    void container.mentors.getSession.execute(sessionId, controller.signal).then((session) => {
      if (!controller.signal.aborted) setData(session);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [sessionId]);

  const session = data?.session;
  const meetingLink = session?.status === 'SCHEDULED' && /^https?:\/\//i.test(session.meetingUrl ?? '')
    ? session.meetingUrl : null;

  return (
    <PageWrapper breadcrumbs={[{ label: 'Notificaciones', href: '/notifications' }, { label: 'Sesión de asesoría', active: true }]}>
      {error && <FeedbackAlert type="error" message="Esta sesión no está disponible para tu cuenta." />}
      {!error && !session && <Loading message="Cargando sesión…" />}
      {session && (
        <Card className="max-w-2xl space-y-4">
          <div>
            <h1 className="text-xl font-bold">{data.projectName}</h1>
            <p className="text-sm text-[var(--text-muted)]">{statuses[session.status] ?? session.status} · {modalities[session.modality] ?? session.modality}</p>
          </div>
          <p><time dateTime={session.startsAt}>{dateTime.format(new Date(session.startsAt))}</time> · {session.durationMinutes} min · Hora de Lima</p>
          <p className="whitespace-pre-wrap break-words">{session.agenda}</p>
          {session.status === 'DONE' && session.agreements && <p className="whitespace-pre-wrap break-words"><strong>Acuerdos</strong><br />{session.agreements}</p>}
          {meetingLink && <a className="font-semibold underline" href={meetingLink} target="_blank" rel="noreferrer">Abrir enlace de la sesión</a>}
        </Card>
      )}
      <Link className="mt-4 inline-block font-semibold underline" to="/notifications">Volver a notificaciones</Link>
    </PageWrapper>
  );
}
