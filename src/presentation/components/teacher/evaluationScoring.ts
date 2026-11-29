import type { ProjectRubric } from '@domain';
import type { EvaluateDeliverablePayload } from '@application/dtos';

export type ScoreInputs = Record<string, string>;

// Devuelve el primer problema encontrado o null; el total ponderado lo calcula el servidor.
export function validateScores(rubric: ProjectRubric, scores: ScoreInputs): string | null {
  for (const criterion of rubric.criteria) {
    const raw = (scores[criterion.id] ?? '').trim();
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value) || value < 0 || value > criterion.maxScore) {
      return `Califica "${criterion.name}" con un número entre 0 y ${criterion.maxScore}.`;
    }
  }
  return null;
}

export function buildEvaluationPayload(
  rubric: ProjectRubric,
  decision: EvaluateDeliverablePayload['decision'],
  generalComment: string,
  scores: ScoreInputs,
  comments: Record<string, string>,
): EvaluateDeliverablePayload {
  return {
    rubricId: rubric.id,
    decision,
    generalComment: generalComment.trim(),
    criteria: rubric.criteria.map((criterion) => {
      const comment = (comments[criterion.id] ?? '').trim();
      return { criterionId: criterion.id, score: Number(scores[criterion.id]), ...(comment ? { comment } : {}) };
    }),
  };
}
