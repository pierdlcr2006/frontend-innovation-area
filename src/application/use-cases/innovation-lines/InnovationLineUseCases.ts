import type { UpdateInnovationLinePayload } from '@application/dtos';
import type { InnovationLine } from '@domain/entities/project';
import type { IInnovationLineRepository } from '@application/ports/IInnovationLineRepository';
import type { CreateInnovationLinePayload } from '@application/dtos';

export class ListInnovationLines {
  private readonly repository: IInnovationLineRepository;
  constructor(repository: IInnovationLineRepository) {
    this.repository = repository;
  }
  execute(signal?: AbortSignal): Promise<InnovationLine[]> {
    return this.repository.listInnovationLines(signal);
  }
}

export class CreateInnovationLine {
  private readonly repository: IInnovationLineRepository;
  constructor(repository: IInnovationLineRepository) {
    this.repository = repository;
  }
  execute(payload: CreateInnovationLinePayload): Promise<InnovationLine> {
    return this.repository.createInnovationLine(payload);
  }
}

export class UpdateInnovationLine {
  private readonly repo: IInnovationLineRepository;
  constructor(repo: IInnovationLineRepository) { this.repo = repo; }
  execute(lineId: string, payload: UpdateInnovationLinePayload): Promise<InnovationLine> {
    return this.repo.updateInnovationLine(lineId, payload);
  }
}
