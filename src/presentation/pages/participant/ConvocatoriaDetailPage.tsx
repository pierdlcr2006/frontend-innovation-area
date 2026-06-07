import { useEffect, useRef, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Calendar,
  LayoutGrid,
  Send,
  Circle,
  Megaphone,
} from 'lucide-react';

import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Loading } from '../../components/ui/Spinner.tsx';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState.tsx';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert.tsx';
import { PostulacionFormModal } from '../../components/participant/PostulacionFormModal.tsx';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import { cn } from '@shared/utils';
import { gsap } from '@infrastructure/config/gsapConfig';
import { useGSAP } from '@gsap/react';
import { Inbox } from 'lucide-react';
import type { EventEditionListItem } from '@domain';
import type { SubmitEditionApplicationInput } from '@application/dtos';

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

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
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

export function ConvocatoriaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateEdition = (location.state as { edition?: EventEditionListItem } | null)?.edition ?? null;

  const [edition, setEdition] = useState<EventEditionListItem | null>(stateEdition);
  const [isLoading, setIsLoading] = useState(!stateEdition);
  const [isPostularOpen, setIsPostularOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const containerRef = useRef<HTMLDivElement>(null);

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

  const handleSubmitApplication = async (input: SubmitEditionApplicationInput) => {
    if (!edition) return null;
    setIsSubmitting(true);
    try {
      const type = String(edition.event.type).toUpperCase();
      if (type === 'INNOVATION_CHALLENGE') {
        await container.applications.submitInnovationChallenge.execute(edition.id, input);
      } else {
        await container.applications.submitPitchOpenCall.execute(edition.id, input);
      }
      setFeedback({ type: 'success', message: 'Postulación enviada correctamente.' });
      return true;
    } catch (error) {
      setIsPostularOpen(false);
      const message = error instanceof ApiClientError && error.message ? error.message : 'No se pudo enviar la postulación.';
      setFeedback({ type: 'error', message });
      return null;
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
                <p className="text-lg leading-relaxed text-[var(--text-muted)]">
                  La descripción detallada de esta convocatoria estará disponible próximamente.
                </p>
              </Card>
            </section>

            {showFullSections && (
              <>
                <section>
                  <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                    <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                    Objetivos Principales
                  </h3>
                  <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8">
                    <p className="text-lg leading-relaxed text-[var(--text-muted)]">
                      Los objetivos de esta convocatoria estarán disponibles próximamente.
                    </p>
                  </Card>
                </section>

                <section>
                  <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                    <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                    Requisitos de Postulación
                  </h3>
                  <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-8">
                    <p className="text-lg leading-relaxed text-[var(--text-muted)]">
                      Los requisitos de postulación estarán disponibles próximamente.
                    </p>
                  </Card>
                </section>
              </>
            )}

            <section>
              <h3 className="mb-6 flex items-center gap-3 text-xl font-bold text-[var(--text-primary)]">
                <div className="h-6 w-1.5 rounded-full bg-[var(--color-brand-500)]" />
                Cronograma de la Convocatoria
              </h3>
              <Card className="rounded-[24px] border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-10">
                <div className="ml-3 flex flex-col gap-0 border-l-2 border-[var(--border-subtle)] pl-4">
                  <TimelineItem title="Apertura de la convocatoria" desc="Inicio de la recepción de propuestas." badge={formatDate(edition.startDate)} status="completed" />
                  <TimelineItem title="Cierre de postulaciones" desc="Fecha límite para enviar tu propuesta." badge={formatDate(edition.endDate)} status="current" />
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
                <DetailItem icon={<Calendar size={20} />} label="CIERRE" value={formatDate(edition.endDate)} />
                <DetailItem icon={<Circle size={20} />} label="ESTADO" value={STATUS_LABELS[edition.status] ?? edition.status} />
              </div>
              <Button onClick={() => setIsPostularOpen(true)} className="group h-14 w-full gap-3 rounded-2xl">
                Postular
                <Send size={18} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Button>
            </Card>
          </div>
        </div>
      </div>

      <PostulacionFormModal
        open={isPostularOpen}
        onOpenChange={setIsPostularOpen}
        editionName={edition.name}
        isSaving={isSubmitting}
        onSubmit={handleSubmitApplication}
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
