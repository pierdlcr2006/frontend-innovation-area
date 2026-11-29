import type { DeliverableEvaluation, ProjectRubric } from '@domain';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface RubricTableProps {
  milestone: string;
  rubric?: ProjectRubric;
  evaluation: DeliverableEvaluation;
  notice?: string;
  onBack: () => void;
}

export function RubricTable({ milestone, rubric, evaluation, notice, onBack }: RubricTableProps) {
  const scores = new Map(evaluation.criteria.map((criterion) => [criterion.criterionId, criterion]));
  const criteria = [...(rubric?.criteria ?? [])].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <Card className="overflow-hidden border border-[var(--border-subtle)] p-0">
      <div className="mentor-surface--featured flex flex-wrap items-center justify-between gap-4 p-5 text-[var(--text-inverse)]">
        <div className="flex min-w-0 items-center gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onBack} aria-label="Volver a calificaciones"
            title="Volver a calificaciones" className="size-11 shrink-0 p-0 text-[var(--text-inverse)] hover:bg-[var(--color-brand-800)]">
            <ArrowLeft size={20} aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <p className="text-sm">Rúbrica de evaluación</p>
            <h2 className="break-words text-xl font-bold">{milestone}</h2>
          </div>
        </div>
        <p className="text-lg font-bold tabular-nums">Puntaje total {evaluation.totalScore} / 20</p>
      </div>
      {notice ? <p role="status" className="p-5">{notice}</p> : criteria.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" aria-label={rubric?.name}>
            <thead className="mentor-surface--featured text-[var(--text-inverse)]">
              <tr>
                <th scope="col" className="min-w-40 p-4">Criterio</th>
                <th scope="col" className="p-4">Peso</th>
                <th scope="col" className="p-4">Puntaje</th>
                <th scope="col" className="min-w-40 p-4">Comentario</th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((criterion) => {
                const result = scores.get(criterion.id);
                return (
                  <tr key={criterion.id} className="border-b border-[var(--border-subtle)]">
                    <th scope="row" className="p-4 font-semibold">
                      {criterion.name}
                      {criterion.description && <p className="mt-1 font-normal text-[var(--text-muted)]">{criterion.description}</p>}
                    </th>
                    <td className="p-4">{criterion.weightPercent}%</td>
                    <td className="whitespace-nowrap p-4 tabular-nums">{result?.score ?? '—'} / {criterion.maxScore}</td>
                    <td className="whitespace-pre-wrap p-4">{result?.comment || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="p-5 text-[var(--text-muted)]">La rúbrica aún no tiene criterios registrados.</p>}
    </Card>
  );
}
