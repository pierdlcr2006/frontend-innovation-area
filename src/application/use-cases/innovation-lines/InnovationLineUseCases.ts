import type { InnovationLine } from '@domain/entities/project';
import type { IInnovationLineRepository } from '@domain/repositories/IInnovationLineRepository';
import type { CreateInnovationLinePayload } from '@domain/repositories/inputs';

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
