import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Plus, Megaphone, Target, Inbox } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Loading } from '../../components/ui/Spinner';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { SCOPE_STATUS_LABELS, SCOPE_NEXT_ACTION } from '../../components/admin/scopeStatus';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { EventCall, EventChallenge } from '@domain';
import type { CreateCallPayload, CreateChallengePayload } from '@application/dtos';

const PERIOD_OPTIONS = [
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

const EDITION_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierta' },
  { value: 'CLOSED', label: 'Cerrada' },
  { value: 'ARCHIVED', label: 'Archivada' },
];

const inputClass = 'h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]';
const textareaClass = 'mt-1.5 w-full resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--color-accent-500)] focus:ring-2 focus:ring-[var(--color-accent-500)]/15';
const labelClass = 'ml-1 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]';

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiClientError && err.message ? err.message : translateApiError(err, fallback);
}

export function AdminEventEditionManagePage() {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const editions = useEventEditions();
  const edition = editions.editions.find((item) => item.id === editionId) ?? null;
  const isDraft = edition?.status === 'DRAFT';
  const editionType = edition ? String(edition.event.type).toUpperCase() : '';
  const isPitch = editionType === 'PITCH_COMPETITION';
  const isChallengeType = editionType === 'INNOVATION_CHALLENGE';

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // --- Edición de campos base (solo mientras está en Borrador) ---
  const [fields, setFields] = useState({ name: '', year: '', period: 'MID_YEAR', startDate: '', endDate: '' });
  const [fieldsHydrated, setFieldsHydrated] = useState(false);
  const [fieldsSubmitted, setFieldsSubmitted] = useState(false);

  useEffect(() => {
    if (!edition || fieldsHydrated) return;
    setFields({
      name: edition.name,
      year: String(edition.year),
      period: edition.period,
      startDate: edition.startDate.slice(0, 10),
      endDate: edition.endDate.slice(0, 10),
    });
    setFieldsHydrated(true);
  }, [edition, fieldsHydrated]);

  const setField = (field: keyof typeof fields, value: string) => setFields((c) => ({ ...c, [field]: value }));
  const endBeforeStart = new Date(fields.endDate).getTime() < new Date(fields.startDate).getTime();
  const fieldErrors = {
    name: fieldsSubmitted && !fields.name.trim() ? 'Ingresa un nombre.' : '',
    endDate: fieldsSubmitted && endBeforeStart ? 'La fecha de fin no puede ser anterior a la de inicio.' : '',
  };

  const handleSaveFields = async (evt: FormEvent) => {
    evt.preventDefault();
    setFieldsSubmitted(true);
    if (!edition || !fields.name.trim() || endBeforeStart) return;
    try {
      await editions.updateEdition(edition.event.id, edition.id, {
        name: fields.name.trim(),
        year: Number(fields.year) || edition.year,
        period: fields.period,
        startDate: fields.startDate,
        endDate: fields.endDate,
      });
      setFeedback({ type: 'success', message: 'Edición actualizada correctamente.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar la edición.') });
    }
  };

  // --- Estado de la edición ---
  const [status, setStatus] = useState('DRAFT');
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  useEffect(() => {
    if (edition) setStatus(edition.status);
  }, [edition]);

  const handleSaveStatus = async () => {
    if (!edition || !status) return;
    setIsSavingStatus(true);
    try {
      await editions.changeStatus(edition.event.id, edition.id, status);
      setFeedback({ type: 'success', message: 'Estado de la edición actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado.') });
    } finally {
      setIsSavingStatus(false);
    }
  };

  // --- Convocatoria (calls), para ediciones de tipo Pitch Competition ---
  // --- Convocatorias (calls), para ediciones de tipo Pitch Competition ---
  const [calls, setCalls] = useState<EventCall[]>([]);
  const [isLoadingCalls, setIsLoadingCalls] = useState(false);
  const [isCreatingCall, setIsCreatingCall] = useState(false);
  const [mutatingCallId, setMutatingCallId] = useState<string | null>(null);
  const [callForm, setCallForm] = useState({ title: '', startDate: '', endDate: '', description: '', rules: '', requirements: '', maxTeamSize: '' });

  const loadCalls = useCallback(async (signal?: AbortSignal) => {
    if (!edition || !isPitch) return;
    setIsLoadingCalls(true);
    try {
      const result = await container.events.listCalls.execute(edition.id, signal);
      if (signal?.aborted) return;
      setCalls(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo cargar las convocatorias.') });
    } finally {
      if (!signal?.aborted) setIsLoadingCalls(false);
    }
  }, [edition, isPitch]);

  useEffect(() => {
    if (!edition || !isPitch) return undefined;
    const controller = new AbortController();
    void loadCalls(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edition?.id, isPitch]);

  const handleCreateCall = async (evt: FormEvent) => {
    evt.preventDefault();
    if (!edition || !callForm.title.trim()) return;
    setIsCreatingCall(true);
    try {
      const payload: CreateCallPayload = {
        title: callForm.title.trim(),
        startDate: callForm.startDate,
        endDate: callForm.endDate,
        ...(callForm.description.trim() ? { description: callForm.description.trim() } : {}),
        ...(callForm.rules.trim() ? { rules: callForm.rules.trim() } : {}),
        ...(callForm.requirements.trim() ? { requirements: callForm.requirements.trim() } : {}),
        ...(callForm.maxTeamSize && Number(callForm.maxTeamSize) > 0 ? { maxTeamSize: Number(callForm.maxTeamSize) } : {}),
      };
      await container.events.createCall.execute(edition.id, payload);
      await loadCalls();
      setCallForm({ title: '', startDate: '', endDate: '', description: '', rules: '', requirements: '', maxTeamSize: '' });
      setFeedback({ type: 'success', message: 'Convocatoria creada como borrador.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo crear la convocatoria.') });
    } finally {
      setIsCreatingCall(false);
    }
  };

  const handleCallAction = async (targetCall: EventCall, nextStatus: string) => {
    if (!edition) return;
    setMutatingCallId(targetCall.id);
    try {
      await container.events.changeCallStatus.execute(edition.id, targetCall.id, nextStatus);
      await loadCalls();
      setFeedback({ type: 'success', message: 'Estado de la convocatoria actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado de la convocatoria.') });
    } finally {
      setMutatingCallId(null);
    }
  };

  // --- Retos (challenges), para ediciones de tipo Innovation Challenge ---
  const [challenges, setChallenges] = useState<EventChallenge[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(false);
  const [isCreatingChallenge, setIsCreatingChallenge] = useState(false);
  const [mutatingChallengeId, setMutatingChallengeId] = useState<string | null>(null);
  const [challengeForm, setChallengeForm] = useState({ title: '', problemStatement: '', description: '', expectedOutcome: '', sponsor: '', innovationLineCode: '' });

  const loadChallenges = useCallback(async (signal?: AbortSignal) => {
    if (!edition || !isChallengeType) return;
    setIsLoadingChallenges(true);
    try {
      const result = await container.events.listChallenges.execute(edition.id, signal);
      if (signal?.aborted) return;
      setChallenges(result ?? []);
    } catch (err) {
      if (signal?.aborted) return;
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudieron cargar los retos.') });
    } finally {
      if (!signal?.aborted) setIsLoadingChallenges(false);
    }
  }, [edition, isChallengeType]);

  useEffect(() => {
    if (!edition || !isChallengeType) return undefined;
    const controller = new AbortController();
    void loadChallenges(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edition?.id, isChallengeType]);

  const handleCreateChallenge = async (evt: FormEvent) => {
    evt.preventDefault();
    if (!edition || !challengeForm.title.trim() || !challengeForm.problemStatement.trim()) return;
    setIsCreatingChallenge(true);
    try {
      const payload: CreateChallengePayload = {
        title: challengeForm.title.trim(),
        problemStatement: challengeForm.problemStatement.trim(),
        ...(challengeForm.description.trim() ? { description: challengeForm.description.trim() } : {}),
        ...(challengeForm.expectedOutcome.trim() ? { expectedOutcome: challengeForm.expectedOutcome.trim() } : {}),
        ...(challengeForm.sponsor.trim() ? { sponsor: challengeForm.sponsor.trim() } : {}),
        ...(challengeForm.innovationLineCode.trim() ? { innovationLineCode: challengeForm.innovationLineCode.trim() } : {}),
      };
      await container.events.createChallenge.execute(edition.id, payload);
      await loadChallenges();
      setChallengeForm({ title: '', problemStatement: '', description: '', expectedOutcome: '', sponsor: '', innovationLineCode: '' });
      setFeedback({ type: 'success', message: 'Reto creado como borrador.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo crear el reto.') });
    } finally {
      setIsCreatingChallenge(false);
    }
  };

  const handleChallengeAction = async (challenge: EventChallenge, nextStatus: string) => {
    if (!edition) return;
    setMutatingChallengeId(challenge.id);
    try {
      await container.events.changeChallengeStatus.execute(edition.id, challenge.id, nextStatus);
      await loadChallenges();
      setFeedback({ type: 'success', message: 'Estado del reto actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado del reto.') });
    } finally {
      setMutatingChallengeId(null);
    }
  };

  if (editions.isLoading && !edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Gestionar edición', active: true },
        ]}
        className="pb-20"
      >
        <Loading message="Cargando edición..." />
      </PageWrapper>
    );
  }

  if (!edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Gestionar edición', active: true },
        ]}
        className="pb-20"
      >
        <AdminEmptyState
          icon={<Inbox size={24} aria-hidden="true" />}
          title="Edición no encontrada"
          description="La edición que buscas no existe o fue eliminada."
          minHeightClassName="min-h-[280px]"
        />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: edition.name, active: true },
      ]}
      className="pb-20 space-y-[var(--space-5)]"
    >
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}

      <Card className="space-y-[var(--space-1)]">
        <div className="flex flex-wrap items-center gap-[var(--space-2)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">{edition.name}</h2>
          <Badge variant="neutral" size="sm" appearance="soft">{edition.event.name}</Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          {edition.year} · {edition.period === 'MID_YEAR' ? 'Mitad de año' : 'Fin de año'} · {formatDate(edition.startDate)} — {formatDate(edition.endDate)}
        </p>
      </Card>

      <Card className="space-y-[var(--space-4)]">
        <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Datos de la edición</h3>
        {!isDraft && (
          <p className="text-sm text-[var(--text-muted)]">Solo se pueden modificar mientras la edición está en Borrador.</p>
        )}
        <form onSubmit={handleSaveFields} className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Nombre"
              value={fields.name}
              onChange={(e) => setField('name', e.target.value)}
              error={fieldErrors.name}
              disabled={!isDraft}
              labelClassName="font-semibold"
              className={inputClass}
            />
          </div>
          <Input
            label="Año"
            type="number"
            value={fields.year}
            onChange={(e) => setField('year', e.target.value)}
            disabled={!isDraft}
            labelClassName="font-semibold"
            className={inputClass}
          />
          <AdminSelectField
            label="Periodo"
            value={fields.period}
            options={PERIOD_OPTIONS}
            onChange={(value) => setField('period', value)}
            disabled={!isDraft}
            triggerClassName={inputClass}
            labelClassName="font-semibold"
          />
          <Input
            label="Fecha de inicio"
            type="date"
            value={fields.startDate}
            onChange={(e) => setField('startDate', e.target.value)}
            disabled={!isDraft}
            labelClassName="font-semibold"
            className={inputClass}
          />
          <Input
            label="Fecha de fin"
            type="date"
            value={fields.endDate}
            onChange={(e) => setField('endDate', e.target.value)}
            error={fieldErrors.endDate}
            disabled={!isDraft}
            labelClassName="font-semibold"
            className={inputClass}
          />
          {isDraft && (
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="navy" disabled={editions.isMutating} className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]">
                <Save size={16} aria-hidden="true" />
                {editions.isMutating ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </div>
          )}
        </form>
      </Card>

      <Card className="space-y-[var(--space-4)]">
        <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">Estado de la edición</h3>
        <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-end">
          <div className="w-full sm:max-w-[260px]">
            <AdminSelectField
              label="Estado"
              value={status}
              options={EDITION_STATUS_OPTIONS}
              onChange={setStatus}
              triggerClassName={inputClass}
              labelClassName="font-semibold"
            />
          </div>
          <Button
            type="button"
            variant="navy"
            disabled={isSavingStatus || status === edition.status}
            onClick={handleSaveStatus}
            className="h-[46px] border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            <Save size={16} aria-hidden="true" />
            {isSavingStatus ? 'Guardando...' : 'Guardar estado'}
          </Button>
        </div>
      </Card>

      {isPitch && (
        <Card className="space-y-[var(--space-4)]">
          <h3 className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            <Megaphone size={16} aria-hidden="true" />
            Convocatorias
          </h3>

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

          <form onSubmit={handleCreateCall} className="grid grid-cols-1 gap-[var(--space-4)] border-t border-[var(--border-default)] pt-[var(--space-4)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Título" value={callForm.title} onChange={(e) => setCallForm((c) => ({ ...c, title: e.target.value }))} placeholder="Convocatoria…" labelClassName="font-semibold" className={inputClass} />
            </div>
            <Input label="Fecha de inicio" type="date" value={callForm.startDate} onChange={(e) => setCallForm((c) => ({ ...c, startDate: e.target.value }))} labelClassName="font-semibold" className={inputClass} />
            <Input label="Fecha de fin" type="date" value={callForm.endDate} onChange={(e) => setCallForm((c) => ({ ...c, endDate: e.target.value }))} labelClassName="font-semibold" className={inputClass} />
            <Input label="Tamaño máx. de equipo" type="number" min={1} value={callForm.maxTeamSize} onChange={(e) => setCallForm((c) => ({ ...c, maxTeamSize: e.target.value }))} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
            <div className="sm:col-span-2">
              <label className={labelClass}>Descripción</label>
              <textarea value={callForm.description} onChange={(e) => setCallForm((c) => ({ ...c, description: e.target.value }))} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Reglas</label>
              <textarea value={callForm.rules} onChange={(e) => setCallForm((c) => ({ ...c, rules: e.target.value }))} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Requisitos</label>
              <textarea value={callForm.requirements} onChange={(e) => setCallForm((c) => ({ ...c, requirements: e.target.value }))} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="navy" disabled={isCreatingCall || !callForm.title.trim()} className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]">
                <Plus size={16} aria-hidden="true" />
                {isCreatingCall ? 'Creando...' : 'Crear convocatoria'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isChallengeType && (
        <Card className="space-y-[var(--space-4)]">
          <h3 className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            <Target size={16} aria-hidden="true" />
            Retos
          </h3>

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
                  <div key={challenge.id} className="flex items-start justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-words text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{challenge.title}</h4>
                        <Badge variant="neutral" size="sm" appearance="soft">{SCOPE_STATUS_LABELS[challenge.status] ?? challenge.status}</Badge>
                      </div>
                      {challenge.problemStatement && (
                        <p className="mt-1 line-clamp-2 break-words text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">{challenge.problemStatement}</p>
                      )}
                    </div>
                    {action ? (
                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        disabled={mutatingChallengeId === challenge.id}
                        onClick={() => handleChallengeAction(challenge, action.status)}
                        className="min-h-10 shrink-0 gap-1.5 px-[var(--space-4)] normal-case tracking-normal"
                      >
                        {ActionIcon && <ActionIcon size={14} aria-hidden="true" />}
                        {mutatingChallengeId === challenge.id ? '...' : action.label}
                      </Button>
                    ) : (
                      <span className="shrink-0 self-center text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin acciones</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <form onSubmit={handleCreateChallenge} className="grid grid-cols-1 gap-[var(--space-4)] border-t border-[var(--border-default)] pt-[var(--space-4)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Título" value={challengeForm.title} onChange={(e) => setChallengeForm((c) => ({ ...c, title: e.target.value }))} placeholder="Reto…" labelClassName="font-semibold" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Problema a resolver</label>
              <textarea value={challengeForm.problemStatement} onChange={(e) => setChallengeForm((c) => ({ ...c, problemStatement: e.target.value }))} rows={3} placeholder="¿Qué problema busca resolver el reto?" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Descripción</label>
              <textarea value={challengeForm.description} onChange={(e) => setChallengeForm((c) => ({ ...c, description: e.target.value }))} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Resultado esperado</label>
              <textarea value={challengeForm.expectedOutcome} onChange={(e) => setChallengeForm((c) => ({ ...c, expectedOutcome: e.target.value }))} rows={2} placeholder="Opcional" className={textareaClass} />
            </div>
            <Input label="Sponsor" value={challengeForm.sponsor} onChange={(e) => setChallengeForm((c) => ({ ...c, sponsor: e.target.value }))} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
            <Input label="Código de línea de innovación" value={challengeForm.innovationLineCode} onChange={(e) => setChallengeForm((c) => ({ ...c, innovationLineCode: e.target.value }))} placeholder="Opcional" labelClassName="font-semibold" className={inputClass} />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="navy" disabled={isCreatingChallenge || !challengeForm.title.trim() || !challengeForm.problemStatement.trim()} className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]">
                <Plus size={16} aria-hidden="true" />
                {isCreatingChallenge ? 'Creando...' : 'Crear reto'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex justify-end">
        <Button type="button" variant="outlined" onClick={() => navigate('/admin/events/editions')} className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]">
          Volver a ediciones
        </Button>
      </div>
    </PageWrapper>
  );
}

export default AdminEventEditionManagePage;
