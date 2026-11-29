import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Target, Inbox } from 'lucide-react';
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
import type { EventChallenge } from '@domain';

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiClientError && err.message ? err.message : translateApiError(err, fallback);
}

export function AdminEventEditionChallengesPage() {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const editions = useEventEditions();
  const edition = editions.editions.find((item) => item.id === editionId) ?? null;

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // --- Retos (challenges) ---
  const [challenges, setChallenges] = useState<EventChallenge[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(false);
  const [mutatingChallengeId, setMutatingChallengeId] = useState<string | null>(null);

  const loadChallenges = useCallback(async (signal?: AbortSignal) => {
    if (!editionId) return;
    setIsLoadingChallenges(true);
    try {
      const result = await container.events.listChallenges.execute(editionId, signal);
      if (signal?.aborted) return;
      setChallenges(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo cargar los retos.') });
    } finally {
      if (!signal?.aborted) setIsLoadingChallenges(false);
    }
  }, [editionId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadChallenges(controller.signal);
    return () => controller.abort();
  }, [loadChallenges]);

  const handleChallengeAction = async (targetChallenge: EventChallenge, nextStatus: string) => {
    if (!editionId) return;
    setMutatingChallengeId(targetChallenge.id);
    try {
      await container.events.changeChallengeStatus.execute(editionId, targetChallenge.id, nextStatus);
      await loadChallenges();
      setFeedback({ type: 'success', message: 'Estado del reto actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado del reto.') });
    } finally {
      setMutatingChallengeId(null);
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: edition ? edition.name : 'Edición', href: `/admin/events/editions/${editionId}/edit` },
        { label: 'Retos', active: true },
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
                <Target size={16} aria-hidden="true" />
                Historial de Retos
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Historial completo de retos registrados para la edición {edition ? edition.name : ''}.
              </p>
            </div>
          </div>

          {isLoadingChallenges ? (
            <Loading message="Cargando retos..." />
          ) : challenges.length === 0 ? (
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title="Sin retos"
              description="Aún no hay retos creados para esta edición."
              minHeightClassName="min-h-[160px]"
            />
          ) : (
            <div className="flex flex-col gap-[var(--space-3)]">
              {challenges.map((challenge) => {
                const action = SCOPE_NEXT_ACTION[challenge.status];
                const ActionIcon = action?.icon;
                return (
                  <div key={challenge.id} className="flex flex-col items-start justify-between gap-[var(--space-3)] sm:flex-row rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{challenge.title}</h4>
                        <Badge variant="neutral" size="sm" appearance="soft">{SCOPE_STATUS_LABELS[challenge.status] ?? challenge.status}</Badge>
                      </div>
                      {challenge.problemStatement && (
                        <p className="mt-1 line-clamp-2 break-words text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">{challenge.problemStatement}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-2">
                      {(challenge.status === 'DRAFT' || challenge.status === 'OPEN') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/admin/challenges/${editionId}/${challenge.id}/edit`)}
                          className="normal-case tracking-normal"
                        >
                          Editar reto
                        </Button>
                      )}
                    {action ? (
                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        disabled={mutatingChallengeId === challenge.id}
                        onClick={() => handleChallengeAction(challenge, action.status)}
                        className="min-h-10 shrink-0 gap-1.5 px-[var(--space-4)] normal-case tracking-normal text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
                      >
                        {ActionIcon && <ActionIcon size={14} aria-hidden="true" />}
                        {mutatingChallengeId === challenge.id ? '...' : action.label}
                      </Button>
                    ) : (
                      <span className="shrink-0 self-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin acciones</span>
                    )}
                    </div>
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

export default AdminEventEditionChallengesPage;
