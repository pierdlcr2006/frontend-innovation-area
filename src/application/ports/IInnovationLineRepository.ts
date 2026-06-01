import type { InnovationLine } from '@domain/entities/project';
import type { CreateInnovationLinePayload } from '@application/dtos';

export interface IInnovationLineRepository {
  listInnovationLines(signal?: AbortSignal): Promise<InnovationLine[]>;
  createInnovationLine(payload: CreateInnovationLinePayload): Promise<InnovationLine>;
}
