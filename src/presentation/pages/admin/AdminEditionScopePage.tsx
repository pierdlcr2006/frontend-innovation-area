import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Inbox, Lock, Plus, Archive, Megaphone, Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Spinner';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';
import { CreateCallModal } from '../../components/admin/CreateCallModal';
import { CreateChallengeModal } from '../../components/admin/CreateChallengeModal';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { useEditionScope } from '../../hooks/admin/useEditionScope';
import type { EditionScopeKind } from '../../hooks/admin/useEditionScope';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { EventEditionListItem, EventCall, EventChallenge } from '@domain';
import type { CreateCallPayload, CreateChallengePayload } from '@application/dtos';

type FeedbackState = { type: 'success' | 'error'; message: string } | null;

const NONE = 'NONE';

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  OPEN: 'Abierta',
  CLOSED: 'Cerrada',
  ARCHIVED: 'Archivada',
};

// Transición lineal del ciclo de vida backend: DRAFT → OPEN → CLOSED → ARCHIVED.
const NEXT_ACTION: Record<string, { status: string; label: string; icon: typeof Plus } | undefined> = {
  DRAFT: { status: 'OPEN', label: 'Abrir', icon: Megaphone },
  OPEN: { status: 'CLOSED', label: 'Cerrar', icon: Lock },
  CLOSED: { status: 'ARCHIVED', label: 'Archivar', icon: Archive },
};

// El tipo de edición decide si gestionamos convocatorias o retos.
function kindForType(type?: string | null): EditionScopeKind | null {
  if (type === 'PITCH_COMPETITION') return 'calls';
  if (type === 'INNOVATION_CHALLENGE') return 'challenges';
  return null;
}

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function AdminEditionScopePage() {
  const editions = useEventEditions();
  const [editionId, setEditionId] = useState<string>(NONE);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<{ id: string; title: string; status: string } | null>(null);

  // Solo ediciones que admiten convocatorias o retos.
  const scopedEditions = useMemo(
    () => editions.editions.filter((e) => kindForType(e.event.type) !== null),
    [editions.editions],
  );

  const selectedEdition: EventEditionListItem | null = useMemo(
    () => scopedEditions.find((e) => e.id === editionId) ?? null,
    [scopedEditions, editionId],
  );
  const kind = kindForType(selectedEdition?.event.type);
  const isCalls = kind === 'calls';
  const noun = isCalls ? 'convocatoria' : 'reto';

  const scope = useEditionScope(selectedEdition ? editionId : null, kind);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const editionOptions = useMemo(() => ([
    { value: NONE, label: 'Selecciona una edición…' },
    ...scopedEditions.map((e) => ({
      value: e.id,
      label: `${e.event.name} · ${e.name} (${e.year}) — ${e.event.type === 'PITCH_COMPETITION' ? 'Convocatorias' : 'Retos'}`,
    })),
  ]), [scopedEditions]);

  const handleCreateCall = async (payload: CreateCallPayload) => {
    try {
      const created = await scope.createCall(payload);
      setFeedback({ type: 'success', message: 'Convocatoria creada como borrador.' });
      return created;
    } catch (error) {
      setIsCreateOpen(false);
      setFeedback({ type: 'error', message: error instanceof ApiClientError && error.message ? error.message : translateApiError(error, 'No se pudo crear la convocatoria.') });
      return null;
    }
  };

  const handleCreateChallenge = async (payload: CreateChallengePayload) => {
    try {
      const created = await scope.createChallenge(payload);
      setFeedback({ type: 'success', message: 'Reto creado como borrador.' });
      return created;
    } catch (error) {
      setIsCreateOpen(false);
      setFeedback({ type: 'error', message: error instanceof ApiClientError && error.message ? error.message : translateApiError(error, 'No se pudo crear el reto.') });
      return null;
    }
  };

  const handleChangeStatus = async () => {
    if (!statusTarget) return;
    const action = NEXT_ACTION[statusTarget.status];
    if (!action) return;
    try {
      await scope.changeStatus(statusTarget.id, action.status);
      setFeedback({ type: 'success', message: `Estado actualizado a ${STATUS_LABELS[action.status]?.toLowerCase()}.` });
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof ApiClientError && error.message ? error.message : translateApiError(error, 'No se pudo actualizar el estado.') });
    } finally {
      setStatusTarget(null);
    }
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Gestión de eventos', href: '/admin/events' },
          { label: 'Convocatorias y retos', active: true },
        ]}
        className="pb-20 space-y-6"
      >
        {feedback && (
          <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
        )}

        <Card className="flex flex-col gap-[var(--space-4)] border-none p-[var(--space-5)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)] sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-[520px]">
            <AdminSelectField
              label="Edición"
              value={editionId}
              options={editionOptions}
              onChange={setEditionId}
              placeholder="Selecciona una edición…"
            />
          </div>
          {selectedEdition && (
            <Button
              type="button"
              variant="navy"
              onClick={() => setIsCreateOpen(true)}
              disabled={scope.isMutating}
              className="min-h-11 shrink-0 gap-2 rounded-full px-6 normal-case tracking-normal"
            >
              <Plus size={16} aria-hidden="true" />
              {isCalls ? 'Crear convocatoria' : 'Crear reto'}
            </Button>
          )}
        </Card>

        {editions.error && <FeedbackAlert type="error" message={editions.error} />}
        {scope.error && <FeedbackAlert type="error" message={scope.error} />}

        {!selectedEdition ? (
          <AdminEmptyState
            icon={<Target size={24} aria-hidden="true" />}
            title="Selecciona una edición"
            description="Elige una edición de tipo Pitch Competition (convocatorias) o Innovation Challenge (retos) para gestionar sus convocatorias y retos."
            minHeightClassName="min-h-[320px]"
          />
        ) : (
          <section className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 xl:grid-cols-3">
            {scope.isLoading ? (
              <Loading message={`Cargando ${isCalls ? 'convocatorias' : 'retos'}...`} className="col-span-full" />
            ) : scope.items.length === 0 ? (
              <div className="md:col-span-2 xl:col-span-3">
                <AdminEmptyState
                  icon={<Inbox size={24} aria-hidden="true" />}
                  title={isCalls ? 'Sin convocatorias' : 'Sin retos'}
                  description={`Crea ${isCalls ? 'una convocatoria' : 'un reto'} con el botón de arriba. Recuerda abrirla luego para recibir postulaciones.`}
                  minHeightClassName="min-h-[280px]"
                />
              </div>
            ) : (
              scope.items.map((item) => {
                const action = NEXT_ACTION[item.status];
                const ActionIcon = action?.icon;
                const call = !isCalls ? null : (item as EventCall);
                const challenge = isCalls ? null : (item as EventChallenge);
                return (
                  <Card
                    key={item.id}
                    className="flex min-h-[170px] flex-col gap-[var(--space-3)] border-none p-[var(--space-4)] shadow-[0px_8px_30px_rgba(30,39,63,0.06)]"
                  >
                    <div className="flex items-start justify-between gap-[var(--space-2)]">
                      <h2 className="min-w-0 break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">
                        {item.title}
                      </h2>
                      <Badge variant="neutral" size="sm" appearance="soft">{STATUS_LABELS[item.status] ?? item.status}</Badge>
                    </div>

                    {item.description && (
                      <p className="line-clamp-3 break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                    )}
                    {challenge?.problemStatement && (
                      <p className="line-clamp-2 break-words text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                        Problema: {challenge.problemStatement}
                      </p>
                    )}
                    {call && (call.startDate || call.endDate) && (
                      <p className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                        <CalendarDays size={13} aria-hidden="true" />
                        {formatDate(call.startDate)} — {formatDate(call.endDate)}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-2)]">
                      {action ? (
                        <Button
                          type="button"
                          variant="navy"
                          size="sm"
                          disabled={scope.isMutating}
                          onClick={() => setStatusTarget({ id: item.id, title: item.title, status: item.status })}
                          className="min-h-11 gap-2 px-[var(--space-4)] normal-case tracking-normal"
                        >
                          {ActionIcon && <ActionIcon size={15} aria-hidden="true" />}
                          {action.label}
                        </Button>
                      ) : (
                        <span className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                          Sin más acciones disponibles.
                        </span>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </section>
        )}
      </PageWrapper>

      {isCalls ? (
        <CreateCallModal
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          isSaving={scope.isMutating}
          onSubmit={handleCreateCall}
        />
      ) : (
        <CreateChallengeModal
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          isSaving={scope.isMutating}
          onSubmit={handleCreateChallenge}
        />
      )}

      <ConfirmationModal
        open={statusTarget !== null}
        onOpenChange={(open) => { if (!open) setStatusTarget(null); }}
        title={statusTarget ? `${NEXT_ACTION[statusTarget.status]?.label} ${noun}` : ''}
        description={statusTarget ? `¿Confirmas cambiar "${statusTarget.title}" a estado ${STATUS_LABELS[NEXT_ACTION[statusTarget.status]?.status ?? '']?.toLowerCase()}?` : ''}
        confirmLabel={statusTarget ? NEXT_ACTION[statusTarget.status]?.label ?? 'Confirmar' : 'Confirmar'}
        variant="navy"
        isConfirming={scope.isMutating}
        onConfirm={handleChangeStatus}
      />
    </>
  );
}

export default AdminEditionScopePage;
