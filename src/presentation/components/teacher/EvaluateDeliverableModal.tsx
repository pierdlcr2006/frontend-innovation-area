import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { Modal } from '../ui/Modal';
import { FormModalShell } from '../ui/FormModalShell';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { Textarea } from '../ui/Textarea';
import { AdminSelectField } from '../admin/AdminSelectField';
import { buildEvaluationPayload, validateScores, type ScoreInputs } from './evaluationScoring';
import type { ProjectDeliverable, ProjectRubric } from '@domain';
import type { EvaluateDeliverablePayload } from '@application/dtos';

const DECISIONS = [
  { value: 'APPROVED', label: 'Aprobar entregable' },
  { value: 'CHANGES_REQUESTED', label: 'Solicitar cambios' },
];

interface Props {
  deliverable: ProjectDeliverable | null;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (deliverableId: string, payload: EvaluateDeliverablePayload) => Promise<void>;
}

// Sin <form>: el footer vive en un portal de Radix. Los errores del backend se muestran dentro del modal.
export function EvaluateDeliverableModal({ deliverable, isSaving, onOpenChange, onSubmit }: Props) {
  const [loaded, setLoaded] = useState<{ rubricId: string; rubric: ProjectRubric | null; failed: boolean } | null>(null);
  const [scores, setScores] = useState<ScoreInputs>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [decision, setDecision] = useState<EvaluateDeliverablePayload['decision']>('APPROVED');
  const [general, setGeneral] = useState('');
  const [error, setError] = useState<string | null>(null);
  const rubricId = deliverable?.rubricId ?? null;

  useEffect(() => {
    if (!rubricId) return undefined;
    const controller = new AbortController();
    container.deliverables.getRubric.execute(rubricId, controller.signal)
      .then((rubric) => { if (!controller.signal.aborted) setLoaded({ rubricId, rubric, failed: false }); })
      .catch(() => { if (!controller.signal.aborted) setLoaded({ rubricId, rubric: null, failed: true }); });
    return () => controller.abort();
  }, [rubricId]);

  const rubric = loaded && loaded.rubricId === rubricId ? loaded.rubric : null;
  const failed = loaded?.rubricId === rubricId && loaded.failed;

  const submit = async () => {
    if (!deliverable || !rubric) return;
    const problem = validateScores(rubric, scores) ?? (general.trim() ? null : 'Escribe un comentario general.');
    if (problem) { setError(problem); return; }
    try {
      await onSubmit(deliverable.id, buildEvaluationPayload(rubric, decision, general, scores, comments));
      setScores({}); setComments({}); setGeneral(''); setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la evaluación.');
    }
  };

  return (
    <Modal open={deliverable !== null} onOpenChange={(open) => { if (!open) setError(null); onOpenChange(open); }}>
      <FormModalShell
        title={`Evaluar: ${deliverable?.stageName ?? ''}`}
        description={deliverable?.fileName ? `Archivo entregado: ${deliverable.fileName} (revisión ${deliverable.revision})` : undefined}
        footer={
          <div className="flex justify-end gap-[var(--space-2)]">
            <Button variant="ghost" className="min-h-11" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button variant="navy" className="min-h-11" disabled={!rubric || isSaving} onClick={submit}>Registrar evaluación</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-[var(--space-4)]">
          {error && <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--color-danger)]">{error}</p>}
          {!rubricId || failed ? (
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">No se pudo cargar la rúbrica de este entregable.</p>
          ) : !rubric ? (
            <>{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</>
          ) : (
            rubric.criteria.map((criterion) => (
              <div key={criterion.id} className="flex flex-col gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-[var(--space-3)]">
                <p className="text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{criterion.name} <span className="font-normal text-[var(--text-muted)]">· {criterion.weightPercent}%</span></p>
                {criterion.description && <p className="text-xs text-[var(--text-muted)]">{criterion.description}</p>}
                <Input label={`Puntaje (0 a ${criterion.maxScore})`} type="number" min={0} max={criterion.maxScore} step="0.5" value={scores[criterion.id] ?? ''} onChange={(e) => setScores((s) => ({ ...s, [criterion.id]: e.target.value }))} />
                <Input label="Comentario (opcional)" value={comments[criterion.id] ?? ''} onChange={(e) => setComments((c) => ({ ...c, [criterion.id]: e.target.value }))} />
              </div>
            ))
          )}
          <AdminSelectField label="Decisión" value={decision} options={DECISIONS} onChange={(v) => setDecision(v as EvaluateDeliverablePayload['decision'])} />
          <Textarea label="Comentario general" rows={3} maxLength={2000} value={general} onChange={(e) => setGeneral(e.target.value)} />
        </div>
      </FormModalShell>
    </Modal>
  );
}
