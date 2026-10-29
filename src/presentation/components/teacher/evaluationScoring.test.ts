import { describe, expect, it } from 'vitest';
import { buildEvaluationPayload, validateScores } from './evaluationScoring';

const rubric = { id: 'r1', name: 'General', description: '', criteria: [
  { id: 'c1', name: 'Claridad', description: '', weightPercent: 50, maxScore: 20, orderIndex: 1 },
  { id: 'c2', name: 'Impacto', description: '', weightPercent: 50, maxScore: 10, orderIndex: 2 },
] };

describe('validateScores', () => {
  it('exige calificar todos los criterios', () => {
    expect(validateScores(rubric, { c1: '15' })).toMatch(/Impacto/);
  });
  it('rechaza puntajes fuera de 0 y el máximo del criterio', () => {
    expect(validateScores(rubric, { c1: '25', c2: '5' })).toMatch(/Claridad.*20/);
    expect(validateScores(rubric, { c1: '5', c2: '-1' })).toMatch(/Impacto/);
  });
  it('rechaza valores no numéricos', () => {
    expect(validateScores(rubric, { c1: 'abc', c2: '5' })).toMatch(/Claridad/);
  });
  it('acepta puntajes válidos incluidos los extremos', () => {
    expect(validateScores(rubric, { c1: '0', c2: '10' })).toBeNull();
  });
});

describe('buildEvaluationPayload', () => {
  it('arma el payload con números y omite comentarios vacíos', () => {
    const payload = buildEvaluationPayload(rubric, 'CHANGES_REQUESTED', ' Ajustar ', { c1: '12.5', c2: '7' }, { c1: ' falta detalle ', c2: '' });
    expect(payload).toEqual({
      rubricId: 'r1', decision: 'CHANGES_REQUESTED', generalComment: 'Ajustar',
      criteria: [{ criterionId: 'c1', score: 12.5, comment: 'falta detalle' }, { criterionId: 'c2', score: 7 }],
    });
  });
});
