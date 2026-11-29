import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, ClipboardList, Clock3, Megaphone, UserRoundCheck } from 'lucide-react';
import type { ApplicationSummary } from '@domain';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { EventCoverImage } from '@presentation/components/events/EventCoverImage';
import { Button } from '@presentation/components/ui/Button';
import { Card } from '@presentation/components/ui/Card';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Loading } from '@presentation/components/ui/Spinner';
import { useApplicantAccess } from '@presentation/hooks/participant/useApplicantAccess';
import { usePublicEventEditions } from '@presentation/hooks/participant/usePublicEventEditions';
import { translateApiError } from '@shared/errorMessages';

const editionsQuery = { size: 3, page: 0, sort: 'endDate,asc' };
const shortDate = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const requestDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });

const statusLabels: Record<string, string> = {
  DRAFT: 'Borrador', SUBMITTED: 'Enviada', UNDER_REVIEW: 'En revisión', OBSERVED: 'Requiere correcciones',
  PRE_SELECTED: 'Preseleccionada', ACCEPTED: 'Aceptada', REJECTED: 'Rechazada', WITHDRAWN: 'Retirada',
  CONVERTED_TO_PROJECT: 'Convertida a proyecto',
};

export function ApplicantHomePage({ scope }: { scope: 'guest' | 'applicant' }) {
  const isApplicant = scope === 'applicant';
  const name = useAuthStore((state) => state.session?.user.fullName)?.trim().split(/\s+/)[0];
  const navigate = useNavigate();
  const editions = usePublicEventEditions(editionsQuery);

  return (
    <PageWrapper className="space-y-8 pb-12">
      <Card className="relative overflow-hidden border border-[var(--border-default)] bg-[var(--surface-base)] p-6 sm:p-9">
        <div className="absolute inset-y-0 left-0 w-1 bg-[var(--color-accent-500)]" aria-hidden="true" />
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--text-muted)]">{isApplicant ? 'Inicio de postulante' : 'Inicio de invitado'}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {name ? `Hola, ${name}` : 'Te damos la bienvenida'}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {isApplicant
                ? 'Explora oportunidades y revisa el estado de tus postulaciones.'
                : 'Explora las convocatorias del Centro de Innovación y solicita acceso cuando estés listo para postular.'}
            </p>
          </div>
          <Button variant="navy" onClick={() => navigate('/convocatorias')} className="shrink-0 normal-case tracking-normal">
            Explorar convocatorias <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
      </Card>

      {isApplicant ? <RecentApplications /> : <GuestAccessCard />}

      <section aria-labelledby="home-editions" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="home-editions" className="text-xl font-bold text-[var(--text-primary)]">Convocatorias abiertas</h2>
          <Link to="/convocatorias" className="text-sm font-semibold text-[var(--text-secondary)] underline underline-offset-4">
            Ver catálogo
          </Link>
        </div>
        {editions.isLoading && <Loading message="Cargando convocatorias…" />}
        {editions.error && <FeedbackAlert type="error" message={editions.error} />}
        {!editions.isLoading && !editions.error && editions.page.content.length === 0 && (
          <Card className="text-sm text-[var(--text-secondary)]">Por ahora no hay convocatorias abiertas.</Card>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {editions.page.content.map((edition) => (
            <Link key={edition.id} to={`/convocatorias/${edition.id}`} state={{ edition }} className="rounded-[var(--radius-lg)]">
              <Card className="h-full overflow-hidden border border-[var(--border-default)] p-0 hover:shadow-[var(--shadow-elevated)]">
                <div className="relative flex h-24 items-center justify-center bg-[var(--surface-subtle)] text-[var(--text-muted)]">
                  <Megaphone size={24} aria-hidden="true" />
                  <EventCoverImage editionId={edition.id} className="absolute inset-0 size-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[var(--text-muted)]">{edition.event.name}</p>
                  <h3 className="mt-1 break-words font-bold text-[var(--text-primary)]">{edition.name}</h3>
                  <p className="mt-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <CalendarDays size={14} aria-hidden="true" /> Fin de edición {shortDate.format(new Date(edition.endDate))}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </PageWrapper>
  );
}

// El estado y la actualización de sesión pertenecen al flujo de acceso desde el inicio de Invitado.
function GuestAccessCard() {
  const access = useApplicantAccess();

  return (
    <Card className="border border-[var(--border-default)]">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[var(--surface-subtle)] text-[var(--text-primary)]">
            {access.request && !access.request.approvedAt ? <Clock3 size={21} aria-hidden="true" /> : <UserRoundCheck size={21} aria-hidden="true" />}
          </span>
          <div aria-live="polite">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {access.request?.approvedAt ? 'Solicitud aprobada' : access.request?.rejectedAt ? 'Solicitud rechazada' : access.request ? 'Solicitud pendiente de revisión' : 'Acceso para postular'}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {access.request?.approvedAt
                ? 'Si tu perfil sigue como Invitado, actualiza el estado para consultar tu acceso.'
                : access.request?.rejectedAt
                  ? access.request.rejectionReason
                  : access.request
                  ? `Enviada el ${requestDate.format(new Date(access.request.requestedAt))}. Un administrador revisará tu solicitud.`
                  : 'Con el perfil de Postulante podrás enviar propuestas y seguir su evaluación.'}
            </p>
          </div>
        </div>
        {access.isLoading ? <Loading message="Consultando acceso…" /> : (access.request && !access.request.rejectedAt) || access.error ? (
          <Button variant="outlined" size="sm" onClick={() => void access.check()} className="shrink-0 normal-case tracking-normal">
            Actualizar estado
          </Button>
        ) : (
          <Button variant="navy" size="sm" disabled={access.isSending} onClick={() => void access.send()} className="shrink-0 normal-case tracking-normal">
            {access.isSending ? 'Enviando…' : access.request?.rejectedAt ? 'Volver a solicitar acceso' : 'Solicitar acceso como postulante'}
          </Button>
        )}
      </div>
      {access.error && <div className="mt-4"><FeedbackAlert type="error" message={access.error} /></div>}
    </Card>
  );
}

// Resumen de las postulaciones propias en el inicio de Postulante.
function RecentApplications() {
  const [items, setItems] = useState<ApplicationSummary[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    void container.applications.listMine.execute(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setItems([...result].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')).slice(0, 3));
      }
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(translateApiError(cause, 'No se pudieron cargar tus postulaciones.'));
    });
    return () => controller.abort();
  }, []);

  return (
    <Card className="border border-[var(--border-default)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
          <ClipboardList size={20} aria-hidden="true" /> Mis postulaciones
        </h2>
        <Link to="/postulaciones" className="text-sm font-semibold text-[var(--text-secondary)] underline underline-offset-4">Ver seguimiento</Link>
      </div>
      {error ? <div className="mt-3"><FeedbackAlert type="error" message={error} /></div>
        : !items ? <Loading message="Cargando postulaciones…" />
          : items.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-secondary)]">Aún no tienes postulaciones. Elige una convocatoria abierta para empezar.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
              {items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="break-words font-medium text-[var(--text-primary)]">{item.title}</span>
                  <span className="rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">{statusLabels[item.status] ?? item.status}</span>
                </li>
              ))}
            </ul>
          )}
    </Card>
  );
}
