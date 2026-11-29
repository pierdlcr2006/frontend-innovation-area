import { AdminSelectField } from '@presentation/components/admin/AdminSelectField';
import { getParticipantScope } from '@shared/roles';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { EventCoverImage } from '@presentation/components/events/EventCoverImage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Calendar,
  LayoutGrid,
  Send,
  Circle,
  Megaphone,
  Lock,
  Trash2,
  ShieldAlert,
  ClipboardList,
  Users,
} from 'lucide-react';

import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Loading } from '../../components/ui/Spinner.tsx';
import { Skeleton } from '../../components/ui/Skeleton.tsx';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState.tsx';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert.tsx';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal.tsx';
import { PostulacionFormModal } from '../../components/participant/PostulacionFormModal.tsx';
import { useApplicationRequirements } from '../../hooks/participant/useApplicationRequirements';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import { cn } from '@shared/utils';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useGSAP } from '@gsap/react';
import { Inbox, MessageSquareWarning, RotateCw, UsersRound } from 'lucide-react';
import type { EventEditionListItem, ApplicationSummary } from '@domain';
import type { SubmitEditionApplicationInput } from '@application/dtos';

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

// Editable y retirable solo cuando NO está en revisión (estado SUBMITTED).
const APPLICATION_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  SUBMITTED: 'Enviada',
  UNDER_REVIEW: 'En revisión',
  OBSERVED: 'Observada',
  PRE_SELECTED: 'Preseleccionada',
  ACCEPTED: 'Aceptada',
  REJECTED: 'Rechazada',
  WITHDRAWN: 'Retirada',
  CONVERTED_TO_PROJECT: 'Convertida a proyecto',
};

const EVENT_TYPE_LABELS: Record<string, string> = {
  PITCH_COMPETITION: 'Pitch Competition',
  INNOVATION_CHALLENGE: 'Innovation Challenge',
};
const STATUS_LABELS: Record<string, string> = { DRAFT: 'Borrador', OPEN: 'Abierta', CLOSED: 'Cerrada', ARCHIVED: 'Archivada' };
const PERIOD_LABELS: Record<string, string> = { MID_YEAR: 'Mitad de año', END_YEAR: 'Fin de año' };

function eventTypeLabel(type: string): string {
  return EVENT_TYPE_LABELS[String(type).toUpperCase()] ?? type;
}

function formatDate(value?: string | null): string {
  if (!value) return 'Por definir';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'long', year: 'numeric', ...(value.length === 10 ? { timeZone: 'UTC' } : {}) }).format(date);
}

export function ConvocatoriaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const scope = useAuthStore((state) => getParticipantScope(state.session?.user.roles ?? []));
  const canApply = scope !== 'guest';
  const stateEdition = (location.state as { edition?: EventEditionListItem } | null)?.edition ?? null;

  const [edition, setEdition] = useState<EventEditionListItem | null>(stateEdition);
  const [isLoading, setIsLoading] = useState(!stateEdition);
  const [isPostularOpen, setIsPostularOpen] = useState(false);
  const [submissionError, setSubmissionError] = useState<string>();
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myApp, setMyApp] = useState<ApplicationSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [observation, setObservation] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Postulación propia del usuario para esta edición (define el estado del botón).
  const loadMyApp = useCallback(async (editionId: string, signal?: AbortSignal) => {
    try {
      const app = await container.applications.getMyEdition.execute(editionId, signal);
      if (!signal?.aborted) setMyApp(app ?? null);
    } catch {
      if (!signal?.aborted) setMyApp(null);
    }
  }, []);

  useEffect(() => {
    if (!edition || !canApply) return undefined;
    const controller = new AbortController();
    void loadMyApp(edition.id, controller.signal);
    return () => controller.abort();
  }, [canApply, edition, loadMyApp]);

  // Una postulación observada muestra el último comentario del evaluador para que sepa qué corregir.
  const myAppId = myApp?.id;
  const myAppIsObserved = String(myApp?.status ?? '').toUpperCase() === 'OBSERVED';
  useEffect(() => {
    if (!myAppId || !myAppIsObserved) {
      setObservation(null);
      return undefined;
    }
    const controller = new AbortController();
    container.applications.getMyById.execute(myAppId, controller.signal)
      .then((detail) => {
        const last = [...detail.reviews].reverse().find((r) => String(r.decision).toUpperCase() === 'OBSERVED');
        setObservation(last?.comments ?? null);
      })
      .catch(() => setObservation(null));
    return () => controller.abort();
  }, [myAppId, myAppIsObserved]);

  // Si se entra por URL directa (sin estado), se resuelve la edición desde el
  // listado público (no existe endpoint público de detalle por id).
  useEffect(() => {
    if (stateEdition || !id) return undefined;
    const controller = new AbortController();
    setIsLoading(true);
    container.events.searchPublicEditions
      .execute({ size: 100 }, controller.signal)
      .then((page) => setEdition(page.content.find((e) => e.id === id) ?? null))
      .catch(() => setEdition(null))
      .finally(() => setIsLoading(false));
    return () => controller.abort();
  }, [id, stateEdition]);

  useGSAP(() => {
    if (!edition) return;
    gsap.timeline()
      .from('.conv-hero', { opacity: 0, y: -20, duration: 0.6 })
      .from('.conv-content', { opacity: 0, x: -20, duration: 0.5 }, '-=0.2')
      .from('.conv-sidebar', { opacity: 0, x: 20, duration: 0.5 }, '-=0.4');
  }, { scope: containerRef, dependencies: [edition?.id] });

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Reglas y elegibilidad de la convocatoria: equipo máximo, formatos de
  // documento admitidos y motivos de bloqueo antes de mostrar "Postular".
  const editionEventType = edition ? String(edition.event.type).toUpperCase() : undefined;
  const requirementsOriginType = editionEventType === 'INNOVATION_CHALLENGE' ? 'CHALLENGE' : editionEventType ? 'OPEN_CALL' : undefined;
  const [selectedChallenge, setSelectedChallenge] = useState<{ editionId: string; id: string }>();
  const challengeId = selectedChallenge?.editionId === edition?.id ? selectedChallenge?.id : undefined;
  const { requirements, isLoading: isLoadingRequirements, error: requirementsError, challengeOptions } =
    useApplicationRequirements(edition?.id, requirementsOriginType, challengeId, true);

  const applicationStart = editionEventType === 'PITCH_COMPETITION' ? requirements?.callStartDate : edition?.startDate;
  const applicationEnd = editionEventType === 'PITCH_COMPETITION' ? requirements?.callEndDate : edition?.endDate;

  const handleSubmitApplication = async (input: SubmitEditionApplicationInput) => {
    if (!edition) return null;
    setSubmissionError(undefined);
    setIsSubmitting(true);
    try {
      const type = String(edition.event.type).toUpperCase();
      if (type === 'INNOVATION_CHALLENGE') {
        await container.applications.submitInnovationChallenge.execute(edition.id, { ...input, challengeId: requirements?.challengeId ?? undefined });
      } else {
        await container.applications.submitPitchOpenCall.execute(edition.id, input);
      }
      setFeedback({ type: 'success', message: 'Postulación enviada correctamente.' });
      await loadMyApp(edition.id);
      return true;
    } catch (error) {
      setSubmissionError(error instanceof ApiClientError && error.message ? error.message : 'No se pudo enviar la postulación.');
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!edition || !myApp) return;
    setIsSubmitting(true);
    try {
      await container.applications.withdraw.execute(myApp.id);
      setFeedback({ type: 'success', message: 'Postulación retirada.' });
      await loadMyApp(edition.id);
    } catch (error) {
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo retirar la postulación.';
      setFeedback({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
      setIsWithdrawOpen(false);
    }
  };

  const handleResubmit = async () => {
    if (!edition || !myApp) return;
    setIsSubmitting(true);
    try {
      await container.applications.resubmit.execute(myApp.id);
      setFeedback({ type: 'success', message: 'Postulación reenviada. Volverá a evaluación.' });
      await loadMyApp(edition.id);
    } catch (error) {
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo reenviar la postulación.';
      setFeedback({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Convocatorias', href: '/convocatorias' }]} className="pb-20">
        <Loading message="Cargando convocatoria..." />
      </PageWrapper>
    );
  }

  if (!edition) {
    return (
      <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Convocatorias', href: '/convocatorias' }]} className="pb-20">
        <AdminEmptyState
          icon={<Inbox size={24} aria-hidden="true" />}
          title="Convocatoria no encontrada"
          description="No pudimos encontrar esta convocatoria. Vuelve al listado e inténtalo de nuevo."
        />
      </PageWrapper>
    );
  }

  const type = String(edition.event.type).toUpperCase();
  const isPitch = type === 'PITCH_COMPETITION';
  // Pitch Competition: solo descripción + cronograma + postular.
  // Innovation Challenge (y otros): formato completo.
  const showFullSections = !isPitch;

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Inicio', href: '/dashboard' },
        { label: 'Convocatorias', href: '/convocatorias' },
        { label: edition.name, active: true },
      ]}
      className="pb-20"
    >
      {feedback && (
        <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <div ref={containerRef}>
        {/* Hero con placeholder de imagen (provisional) */}
        <div className="conv-hero relative mb-6 flex h-48 items-end overflow-hidden rounded-[24px] bg-gradient-to-br from-[var(--color-brand-500)] to-[var(--color-accent-600)] p-6 sm:mb-10 sm:h-60 sm:p-8">
          <Megaphone size={120} className="pointer-events-none absolute -right-4 -top-4 text-[var(--text-inverse)]/10" aria-hidden="true" />
          <EventCoverImage
            editionId={edition.id}
            callId={requirements?.callId}
            className="absolute inset-0 h-full w-full object-cover brightness-50"
          />
          <div className="relative">
            <span className="inline-block rounded-full bg-[var(--surface-base)]/90 px-3 py-1 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-brand-600)]">
              {eventTypeLabel(edition.event.type)}
            </span>
            <h1 className="mt-3 text-2xl font-black text-[var(--text-inverse)] sm:text-4xl">{edition.name}</h1>
            <p className="mt-1 text-sm font-semibold text-[var(--text-inverse)]/80">
              {edition.event.name} · {edition.year} · {PERIOD_LABELS[edition.period] ?? edition.period}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 md:grid md:grid-cols-12 md:gap-8 lg:gap-10">
          {/* Contenido principal */}
          <div className="conv-content flex flex-col gap-8 md:col-span-7 lg:col-span-8 lg:gap-12">
            <section>
              <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                Descripción de la Convocatoria
              </h3>
              <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8">
                <p className="whitespace-pre-line text-base leading-relaxed text-[var(--text-secondary)]">
                  {requirements?.callDescription || requirements?.challengeProblem || 'No hay una descripción publicada.'}
                </p>
              </Card>
            </section>

            {showFullSections && (
              <section>
                <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                  <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                  Objetivos Principales
                </h3>
                <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8">
                  <p className="text-lg leading-relaxed text-[var(--text-muted)]">
                    {requirements?.challengeExpectedOutcome
                      || requirements?.challengeProblem
                      || 'Los objetivos de esta convocatoria estarán disponibles próximamente.'}
                  </p>
                </Card>
              </section>
            )}

            {/* Requisitos de postulación: reglas, equipo máximo, formatos de
                documento y elegibilidad, resueltos desde GET .../requirements. */}
            <section>
              <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                Requisitos de Postulación
              </h3>
              <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8">
                {challengeOptions.length > 1 && (
                  <div className="mb-4">
                    <AdminSelectField label="Reto" value={challengeId ?? ''} placeholder="Elige un reto"
                      options={challengeOptions.map(({ id, title }) => ({ value: id, label: title }))}
                      onChange={(id) => setSelectedChallenge({ editionId: edition.id, id })} />
                  </div>
                )}
                {isLoadingRequirements ? (
                  <div className="flex flex-col gap-3">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                ) : requirements ? (
                  <div className="flex flex-col gap-6">
                    {canApply && !myApp && !requirements.eligible && requirements.blockingReasons.length > 0 && (
                      <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4">
                        <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[var(--color-danger)]" aria-hidden="true" />
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-bold text-[var(--color-danger)]">No puedes postular todavía</p>
                          <ul className="list-inside list-disc text-sm font-medium text-[var(--color-danger)]/90">
                            {requirements.blockingReasons.map((reason) => <li key={reason}>{reason}</li>)}
                          </ul>
                        </div>
                      </div>
                    )}

                    {[
                      { label: 'Requisitos de la convocatoria', content: requirements.callRequirements },
                      { label: 'Bases de la convocatoria', content: requirements.callRules },
                    ].filter(({ content }) => Boolean(content)).map(({ label, content }) => (
                      <div key={label} className="flex items-start gap-3">
                        <ClipboardList size={20} className="mt-0.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                        <div>
                          <h4 className="font-semibold text-[var(--text-primary)]">{label}</h4>
                          <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">{content}</p>
                        </div>
                      </div>
                    ))}

                    <div className="flex items-start gap-3">
                      <Users size={20} className="mt-0.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      <p className="text-base leading-relaxed text-[var(--text-muted)]">
                        Equipo máximo: <span className="font-bold text-[var(--text-primary)]">{requirements.maxTeamSize ?? 'sin límite'}</span> integrantes (incluyéndote).
                      </p>
                    </div>

                    {requirements.documentRequirements.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <p className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">Documentos requeridos</p>
                        <ul className="flex flex-col gap-1.5">
                          {requirements.documentRequirements.map((doc) => (
                            <li key={doc.documentType} className="text-sm text-[var(--text-muted)]">
                              <span className="font-bold text-[var(--text-primary)]">{doc.documentType}</span>
                              {' — '}
                              {doc.allowedExtensions.join(', ').toUpperCase()} · máx. {(doc.maxFileSizeBytes / (1024 * 1024)).toFixed(0)} MB
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-lg leading-relaxed text-[var(--text-muted)]">
                    {challengeOptions.length > 1 && !challengeId ? 'Selecciona un reto para ver sus requisitos.' : requirementsError ? 'No hay requisitos disponibles para consultar en este momento.' : 'Los requisitos de postulación estarán disponibles próximamente.'}
                  </p>
                )}
              </Card>
            </section>

            <section>
              <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                Cronograma de la Convocatoria
              </h3>
              <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-10">
                <div className="ml-3 flex flex-col gap-0 border-l-2 border-[var(--border-subtle)] pl-4">
                  <TimelineItem title="Apertura de la convocatoria" desc="Inicio de la recepción de propuestas." badge={formatDate(applicationStart)} status="completed" />
                  <TimelineItem title="Cierre de postulaciones" desc="Fecha límite para enviar tu propuesta." badge={formatDate(applicationEnd)} status="current" />
                  <TimelineItem title="Evaluación" desc="Revisión de las propuestas recibidas." badge="Próximamente" status="upcoming" />
                  <TimelineItem title="Resultados" desc="Anuncio de los seleccionados." badge="Próximamente" status="upcoming" isLast />
                </div>
              </Card>
            </section>
          </div>

          {/* Sidebar */}
          <div className="conv-sidebar flex flex-col gap-6 md:col-span-5 lg:col-span-4">
            <Card className="border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8 shadow-sm">
              <h4 className="mb-8 text-sm font-bold uppercase tracking-tight text-[var(--text-primary)]">Detalles</h4>
              <div className="mb-10 flex flex-col gap-8">
                <DetailItem icon={<LayoutGrid size={20} />} label="EVENTO" value={eventTypeLabel(edition.event.type)} />
                <DetailItem icon={<Calendar size={20} />} label="CIERRE" value={formatDate(applicationEnd)} />
                <DetailItem icon={<Circle size={20} />} label="ESTADO" value={STATUS_LABELS[edition.status] ?? edition.status} />
              </div>
              {(() => {
                if (!canApply) {
                  return <Link to="/dashboard" className="text-sm font-semibold text-[var(--text-secondary)] underline underline-offset-4">Solicitar acceso como postulante</Link>;
                }
                const appStatus = myApp ? String(myApp.status).toUpperCase() : null;
                // Las acciones las define el backend (availableActions); si faltan, se deducen del estado.
                const actions = myApp?.availableActions ?? (appStatus === 'SUBMITTED' ? ['EDIT', 'WITHDRAW'] : appStatus === 'OBSERVED' ? ['EDIT', 'RESUBMIT'] : []);
                const canWithdraw = actions.includes('WITHDRAW');
                const canResubmit = actions.includes('RESUBMIT');
                const teamId = myApp?.teamId;
                const teamButton = scope === 'student' && teamId && (
                  <Button variant="navy"
                    onClick={() => navigate(`/my-teams?equipo=${encodeURIComponent(teamId)}`)}
                    className="mentor-raised-action mentor-raised-action--navy h-12 w-full gap-2 normal-case">
                    <UsersRound size={16} aria-hidden="true" /> Gestionar equipo
                  </Button>
                );

                // Una postulación retirada ya no cuenta como activa: si es elegible, puede postular de nuevo.
                if (!myApp || appStatus === 'WITHDRAWN') {
                  // No eligible según GET .../requirements: se bloquea "Postular" y se
                  // explican los motivos (ya visibles también en la sección de requisitos).
                  const notEligible = requirements ? !requirements.eligible : requirementsOriginType === 'CHALLENGE';
                  return (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="navy"
                        onClick={() => setIsPostularOpen(true)}
                        disabled={notEligible || isLoadingRequirements}
                        className="mentor-raised-action mentor-raised-action--navy group h-14 w-full gap-3 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Postular
                        <Send size={18} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                      </Button>
                      {myApp && !notEligible && (
                        <p className="text-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                          Retiraste tu postulación anterior. Puedes postular de nuevo.
                        </p>
                      )}
                      {notEligible && (
                        <p className="text-center text-[length:var(--text-xs)] font-semibold text-[var(--color-danger)]">
                          No cumples los requisitos para postular. Revisa la sección de requisitos.
                        </p>
                      )}
                    </div>
                  );
                }

                if (canWithdraw || canResubmit || appStatus === 'OBSERVED') {
                  return (
                    <div className="flex flex-col gap-3">
                      {appStatus === 'OBSERVED' && (
                        <div role="status" className="rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-[var(--space-4)]" data-testid="application-observation">
                          <p className="inline-flex items-center gap-2 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">
                            <MessageSquareWarning size={16} aria-hidden="true" /> Tu postulación tiene observaciones
                          </p>
                          <p className="mt-1 whitespace-pre-line text-[length:var(--text-sm)] text-[var(--text-secondary)]">
                            {observation ?? 'Corrige la propuesta según los comentarios del evaluador y reenvíala.'}
                          </p>
                        </div>
                      )}
                      {canResubmit && (
                        <Button variant="navy" onClick={() => void handleResubmit()} disabled={isSubmitting} className="mentor-raised-action mentor-raised-action--navy group h-14 w-full gap-3">
                          {isSubmitting ? 'Reenviando…' : 'Reenviar a evaluación'}
                          <RotateCw size={18} aria-hidden="true" />
                        </Button>
                      )}
                      {teamButton}
                      {canWithdraw && <Button
                        variant="ghost"
                        onClick={() => setIsWithdrawOpen(true)}
                        className="mentor-raised-action mentor-raised-action--wine h-12 w-full gap-2 normal-case"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Retirar postulación
                      </Button>}
                    </div>
                  );
                }

                return (
                  <div className="flex flex-col gap-2">
                    <Button disabled className="h-14 w-full gap-3 rounded-2xl disabled:cursor-not-allowed disabled:opacity-60">
                      <Lock size={18} aria-hidden="true" />
                      {appStatus === 'WITHDRAWN' ? 'Postulación retirada' : `Postulación: ${APPLICATION_STATUS_LABELS[appStatus ?? ''] ?? appStatus}`}
                    </Button>
                    <p className="text-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                      {appStatus === 'WITHDRAWN'
                        ? 'Retiraste tu postulación para esta convocatoria.'
                        : 'Consulta el estado y las acciones disponibles en Postulaciones.'}
                    </p>
                    {teamButton}
                  </div>
                );
              })()}
            </Card>
          </div>
        </div>
      </div>

      <PostulacionFormModal
        open={isPostularOpen}
        onOpenChange={(open) => { setIsPostularOpen(open); if (!open) setSubmissionError(undefined); }}
        submissionError={submissionError}
        editionId={edition.id}
        editionName={edition.name}
        isSaving={isSubmitting}
        onSubmit={handleSubmitApplication}
        documentRequirement={requirements?.documentRequirements.find(({ documentType }) => documentType === 'PROPOSAL')}
        useExistingTeams={scope === 'student'}
        maxTeamSize={requirements?.maxTeamSize}
      />

      <ConfirmationModal
        open={isWithdrawOpen}
        title="Retirar postulación"
        description={`¿Seguro que deseas retirar "${myApp?.title ?? ''}"? Quedará fuera del proceso de evaluación.`}
        confirmLabel="Retirar"
        raised
        variant="danger"
        isConfirming={isSubmitting}
        onOpenChange={setIsWithdrawOpen}
        onConfirm={handleWithdraw}
      />
    </PageWrapper>
  );
}

function TimelineItem({ title, desc, badge, status, isLast }: {
  title: string;
  desc: string;
  badge: string;
  status: 'completed' | 'current' | 'upcoming';
  isLast?: boolean;
}) {
  return (
    <div className={cn('relative pb-12 pl-12', isLast && 'pb-0')}>
      <div className={cn(
        'absolute left-[-13px] top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border-[5px] border-[var(--surface-base)] shadow-md',
        status === 'completed' && 'bg-[var(--color-success)]',
        status === 'current' && 'bg-[var(--color-warning)]',
        status === 'upcoming' && 'bg-[var(--border-default)]',
      )}>
        {status === 'completed' ? <CheckCircle2 size={12} className="text-[var(--text-inverse)]" /> : status === 'current' ? <Circle size={8} fill="currentColor" className="text-[var(--text-inverse)]" /> : null}
      </div>
      <div className="flex flex-col gap-3">
        <h4 className="text-xl font-bold leading-none text-[var(--text-primary)]">{title}</h4>
        <p className="text-base font-medium leading-relaxed text-[var(--text-muted)]">{desc}</p>
        <div className="inline-flex self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
          {badge}
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-muted)] shadow-sm">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="mb-0.5 text-[9px] font-bold tracking-[0.1em] text-[var(--text-muted)]">{label}</span>
        <span className="text-sm font-bold text-[var(--text-primary)]">{value}</span>
      </div>
    </div>
  );
}
