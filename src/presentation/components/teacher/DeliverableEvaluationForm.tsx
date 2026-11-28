import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { Textarea } from '@presentation/components/ui/Textarea';
import { buildEvaluationPayload, validateScores, type ScoreInputs } from './evaluationScoring';
import type { ProjectDeliverable, ProjectRubric } from '@domain';
import type { EvaluateDeliverablePayload } from '@application/dtos';

const decisions = [
  { value: 'APPROVED', label: 'Aprobar' },
  { value: 'CHANGES_REQUESTED', label: 'Solicitar cambios' },
] as const;

// Mantiene juntos los criterios de la rúbrica y la decisión que se envía al servidor.
export function DeliverableEvaluationForm({ deliverable, isSaving, onSubmit }: {
  deliverable: ProjectDeliverable;
  isSaving: boolean;
  onSubmit: (deliverableId: string, payload: EvaluateDeliverablePayload) => Promise<void>;
}) {
  const [loaded, setLoaded] = useState<{ rubricId: string; rubric: ProjectRubric | null; failed: boolean } | null>(null);
  const [scores, setScores] = useState<ScoreInputs>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [decision, setDecision] = useState<EvaluateDeliverablePayload['decision']>('APPROVED');
  const [general, setGeneral] = useState('');
  const [error, setError] = useState<string | null>(null);
  const rubricId = deliverable.rubricId;

  useEffect(() => {
    if (!rubricId) return undefined;
    const controller = new AbortController();
    container.deliverables.getRubric.execute(rubricId, controller.signal)
      .then((rubric) => { if (!controller.signal.aborted) setLoaded({ rubricId, rubric, failed: false }); })
      .catch(() => { if (!controller.signal.aborted) setLoaded({ rubricId, rubric: null, failed: true }); });
    return () => controller.abort();
  }, [rubricId]);

  const current = loaded && loaded.rubricId === rubricId ? loaded : null;
  const rubric = current?.rubric ?? null;
  const failed = current?.failed ?? false;

  const submit = async () => {
    if (!rubric || isSaving) return;
    const problem = validateScores(rubric, scores) ?? (general.trim() ? null : 'Escribe un comentario general.');
    if (problem) { setError(problem); return; }
    try {
      await onSubmit(deliverable.id, buildEvaluationPayload(rubric, decision, general, scores, comments));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la evaluación.');
    }
  };

  return (
    <form
      className="grid gap-[var(--space-5)] [&_input:not([type=radio])]:rounded-[var(--radius-sm)] [&_input:not([type=radio])]:border! [&_input:not([type=radio])]:border-solid! [&_input:not([type=radio])]:border-[var(--border-default)] [&_input:not([type=radio])]:shadow-none! [&_input:not([type=radio])]:transition-none [&_textarea]:min-h-0 [&_textarea]:resize-none! [&_textarea]:overflow-y-auto [&_textarea]:rounded-[var(--radius-sm)] [&_textarea]:border! [&_textarea]:border-solid! [&_textarea]:border-[var(--border-default)] [&_textarea]:shadow-none! [&_textarea]:transition-none [&_input:not([type=radio]):focus-visible]:outline-2! [&_input:not([type=radio]):focus-visible]:-outline-offset-2! [&_textarea:focus-visible]:outline-2! [&_textarea:focus-visible]:-outline-offset-2! [&_input:not([type=radio]):focus-visible]:outline-[var(--border-brand)] [&_textarea:focus-visible]:outline-[var(--border-brand)]"
      noValidate
      onSubmit={(event) => { event.preventDefault(); void submit(); }}
    >
      {error && <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-sm text-[var(--color-danger)]">{error}</p>}
      {!rubricId || failed ? (
        <p role="alert" className="text-sm text-[var(--text-secondary)]">No se pudo cargar la rúbrica de este entregable.</p>
      ) : !rubric ? (
        <Skeleton aria-label="Cargando rúbrica" className="h-48 w-full" />
      ) : (
        <div role="table" aria-label="Rúbrica de evaluación" className="rounded-[var(--radius-md)] border border-[var(--border-default)]">
          <div role="row" className="hidden grid-cols-[minmax(0,1.05fr)_8rem_minmax(0,1.2fr)] rounded-t-[var(--radius-md)] bg-[var(--surface-subtle)] text-sm font-bold md:grid">
            <div role="columnheader" className="p-[var(--space-3)]">Criterio (peso)</div>
            <div role="columnheader" className="p-[var(--space-3)]">Puntaje</div>
            <div role="columnheader" className="p-[var(--space-3)]">Comentario opcional</div>
          </div>
          {rubric.criteria.map((criterion) => (
            <div key={criterion.id} role="row" className="grid gap-[var(--space-3)] border-t border-[var(--border-default)] p-[var(--space-3)] first:border-t-0 md:grid-cols-[minmax(0,1.05fr)_8rem_minmax(0,1.2fr)] md:items-center md:gap-0 md:p-0">
              <div role="rowheader" className="min-w-0 md:p-[var(--space-3)]">
                <p className="font-bold">{criterion.name} <span className="font-normal text-[var(--text-secondary)]">({criterion.weightPercent}%)</span></p>
                {criterion.description && <p className="text-sm text-[var(--text-secondary)]">{criterion.description}</p>}
              </div>
              <div role="cell" className="flex max-w-40 items-center gap-[var(--space-2)] md:p-[var(--space-3)]">
                <Input aria-label={`Puntaje de ${criterion.name} (0 a ${criterion.maxScore})`} type="number" min={0} max={criterion.maxScore} step="0.01" value={scores[criterion.id] ?? ''} onChange={(e) => setScores((previous) => ({ ...previous, [criterion.id]: e.target.value }))} />
                <span className="shrink-0 text-sm text-[var(--text-secondary)]">/ {criterion.maxScore}</span>
              </div>
              <div role="cell" className="min-w-0 md:p-[var(--space-3)]">
                <Textarea aria-label={`Comentario opcional de ${criterion.name}`} placeholder="Comentario opcional" rows={2} maxLength={1000} value={comments[criterion.id] ?? ''} onChange={(e) => setComments((previous) => ({ ...previous, [criterion.id]: e.target.value }))} />
              </div>
            </div>
          ))}
        </div>
      )}
      <fieldset className="flex flex-wrap items-center gap-x-[var(--space-5)] gap-y-[var(--space-2)]">
        <legend className="mb-[var(--space-2)] font-bold">Decisión</legend>
        {decisions.map(({ value, label }) => (
          <label key={value} className="inline-flex min-h-11 items-center gap-[var(--space-2)] text-sm">
            <input type="radio" name="decision" value={value} checked={decision === value} onChange={() => setDecision(value)} className="size-4 accent-[var(--color-brand-500)]" />
            {label}
          </label>
        ))}
      </fieldset>
      <Textarea label="Comentario general" aria-label="Comentario general" required rows={3} maxLength={2000}
        value={general} onChange={(e) => setGeneral(e.target.value)}
      />
      <div className="flex justify-end">
        <Button type="submit" variant="navy" className="mentor-raised-action mentor-raised-action--navy normal-case tracking-normal" disabled={!rubric || isSaving}>
          {isSaving ? 'Registrando…' : 'Registrar evaluación'}
        </Button>
      </div>
    </form>
  );
}
