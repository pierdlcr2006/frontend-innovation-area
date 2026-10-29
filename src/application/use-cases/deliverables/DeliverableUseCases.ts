import type { DeliverableEvaluation, ProjectDeliverable, ProjectRubric } from '@domain/entities/deliverable';
import type { IDeliverableRepository } from '@application/ports/IDeliverableRepository';
import type { EvaluateDeliverablePayload, MyEvaluationsParams } from '@application/dtos';
import type { PageResponse } from '@shared/pagination';

export class ListProjectDeliverables {
  private readonly repo: IDeliverableRepository;
  constructor(repo: IDeliverableRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectDeliverable[]> { return this.repo.list(projectId, signal); }
}

export class GetProjectRubric {
  private readonly repo: IDeliverableRepository;
  constructor(repo: IDeliverableRepository) { this.repo = repo; }
  execute(rubricId: string, signal?: AbortSignal): Promise<ProjectRubric> { return this.repo.getRubric(rubricId, signal); }
}

export class EvaluateDeliverable {
  private readonly repo: IDeliverableRepository;
  constructor(repo: IDeliverableRepository) { this.repo = repo; }
  execute(projectId: string, deliverableId: string, payload: EvaluateDeliverablePayload): Promise<DeliverableEvaluation> {
    return this.repo.evaluate(projectId, deliverableId, payload);
  }
}

export class SubmitDeliverable {
  private readonly repo: IDeliverableRepository;
  constructor(repo: IDeliverableRepository) { this.repo = repo; }
  execute(projectId: string, deliverableId: string, documentId: string): Promise<ProjectDeliverable> {
    return this.repo.submit(projectId, deliverableId, documentId);
  }
}

export class ListMyEvaluations {
  private readonly repo: IDeliverableRepository;
  constructor(repo: IDeliverableRepository) { this.repo = repo; }
  execute(params: MyEvaluationsParams, signal?: AbortSignal): Promise<PageResponse<DeliverableEvaluation>> {
    return this.repo.listMyEvaluations(params, signal);
  }
}
