import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Megaphone, Inbox } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Loading } from '../../components/ui/Spinner';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { SCOPE_STATUS_LABELS, SCOPE_NEXT_ACTION } from '../../components/admin/scopeStatus';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { EventCall } from '@domain';

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiClientError && err.message ? err.message : translateApiError(err, fallback);
}

export function AdminEventEditionCallsPage() {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const editions = useEventEditions();
  const edition = editions.editions.find((item) => item.id === editionId) ?? null;

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // --- Convocatorias (calls) ---
  const [calls, setCalls] = useState<EventCall[]>([]);
  const [isLoadingCalls, setIsLoadingCalls] = useState(false);
  const [mutatingCallId, setMutatingCallId] = useState<string | null>(null);

  const loadCalls = useCallback(async (signal?: AbortSignal) => {
    if (!editionId) return;
    setIsLoadingCalls(true);
    try {
      const result = await container.events.listCalls.execute(editionId, signal);
      if (signal?.aborted) return;
      setCalls(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo cargar las convocatorias.') });
    } finally {
      if (!signal?.aborted) setIsLoadingCalls(false);
    }
  }, [editionId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadCalls(controller.signal);
    return () => controller.abort();
  }, [loadCalls]);

  const handleCallAction = async (targetCall: EventCall, nextStatus: string) => {
    if (!editionId) return;
    setMutatingCallId(targetCall.id);
    try {
      await container.events.changeCallStatus.execute(editionId, targetCall.id, nextStatus);
      await loadCalls();
      setFeedback({ type: 'success', message: 'Estado de la convocatoria actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado de la convocatoria.') });
    } finally {
      setMutatingCallId(null);
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: edition ? edition.name : 'Edición', href: `/admin/events/editions/${editionId}/edit` },
        { label: 'Convocatorias', active: true },
      ]}
      className="pb-20"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="flex flex-col gap-[var(--space-5)]">
        <Card className="space-y-[var(--space-4)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                <Megaphone size={16} aria-hidden="true" />
                Historial de Convocatorias
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Historial completo de convocatorias registradas para la edición {edition ? edition.name : ''}.
              </p>
            </div>
          </div>

          {isLoadingCalls ? (
            <Loading message="Cargando convocatorias..." />
          ) : calls.length === 0 ? (
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title="Sin convocatorias"
              description="Aún no hay convocatorias creadas para esta edición."
              minHeightClassName="min-h-[160px]"
            />
          ) : (
            <div className="flex flex-col gap-[var(--space-3)]">
              {calls.map((c) => {
                const action = SCOPE_NEXT_ACTION[c.status];
                const ActionIcon = action?.icon;
                return (
                  <div key={c.id} className="flex items-start justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{c.title}</h4>
                        <Badge variant={c.status === 'OPEN' ? 'success' : 'neutral'} size="sm" appearance="soft">
                          {SCOPE_STATUS_LABELS[c.status] ?? c.status}
                        </Badge>
                      </div>
                      {c.description && <p className="mt-1 break-words text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)]">{c.description}</p>}
                      {(c.startDate || c.endDate) && (
                        <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                          {formatDate(c.startDate)} — {formatDate(c.endDate)}
                        </p>
                      )}
                    </div>
                    {action ? (
                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        disabled={mutatingCallId === c.id}
                        onClick={() => handleCallAction(c, action.status)}
                        className="min-h-10 shrink-0 gap-1.5 px-[var(--space-4)] normal-case tracking-normal text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
                      >
                        {ActionIcon && <ActionIcon size={14} aria-hidden="true" />}
                        {mutatingCallId === c.id ? '...' : action.label}
                      </Button>
                    ) : (
                      <span className="shrink-0 self-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin acciones</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button type="button" variant="outlined" onClick={() => navigate(`/admin/events/editions/${editionId}/edit`)} className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]">
            Volver a gestión
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
}

export default AdminEventEditionCallsPage;
