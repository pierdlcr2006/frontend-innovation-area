// Entregables por hito, rúbricas y evaluaciones del mentor.

export type DeliverableStatus = 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'CHANGES_REQUESTED';
export type EvaluationDecision = 'APPROVED' | 'CHANGES_REQUESTED';

export type CriterionScore = {
  criterionId: string;
  score: number;
  comment?: string | null;
};

export type DeliverableEvaluation = {
  id: string;
  deliverableId: string;
  projectId: string;
  documentId: string;
  revision: number;
  mentorId: string;
  rubricId: string;
  totalScore: number;
  generalComment: string;
  decision: DeliverableStatus | string;
  criteria: CriterionScore[];
  createdAt: string;
};

// `id` coincide con el id del hito (stage): hay un entregable por hito aunque siga PENDING.
export type ProjectDeliverable = {
  id: string;
  projectId: string;
  stageName: string;
  dueDate?: string | null;
  rubricId?: string | null;
  status: DeliverableStatus | string;
  revision: number;
  documentId?: string | null;
  fileName?: string | null;
  fileUrl?: string | null;
  submittedBy?: string | null;
  submittedAt?: string | null;
  evaluatedAt?: string | null;
  latestEvaluation?: DeliverableEvaluation | null;
};

export type RubricCriterion = {
  id: string;
  name: string;
  description: string;
  weightPercent: number;
  maxScore: number;
  orderIndex: number;
};

export type ProjectRubric = {
  id: string;
  name: string;
  description: string;
  criteria: RubricCriterion[];
};

export type DeliverableAiReview = {
  summary: string;
  partial: boolean;
  criteria: Array<{
    id: string;
    name: string;
    weightPercent: number;
    evidence: string;
    nextStep: string;
  }>;
};
