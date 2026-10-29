import type { DeliverableEvaluation, ProjectDeliverable, ProjectRubric } from '@domain/entities/deliverable';
import type { EvaluateDeliverablePayload, MyEvaluationsParams } from '@application/dtos';
import type { PageResponse } from '@shared/pagination';

export interface IDeliverableRepository {
  list(projectId: string, signal?: AbortSignal): Promise<ProjectDeliverable[]>;
  getRubric(rubricId: string, signal?: AbortSignal): Promise<ProjectRubric>;
  evaluate(projectId: string, deliverableId: string, payload: EvaluateDeliverablePayload): Promise<DeliverableEvaluation>;
  submit(projectId: string, deliverableId: string, documentId: string): Promise<ProjectDeliverable>;
  listMyEvaluations(params: MyEvaluationsParams, signal?: AbortSignal): Promise<PageResponse<DeliverableEvaluation>>;
}
