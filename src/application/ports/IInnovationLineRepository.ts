import type { InnovationLine } from '@domain/entities/project';
import type { CreateInnovationLinePayload, UpdateInnovationLinePayload } from '@application/dtos';

export interface IInnovationLineRepository {
  listInnovationLines(signal?: AbortSignal): Promise<InnovationLine[]>;
  createInnovationLine(payload: CreateInnovationLinePayload): Promise<InnovationLine>;
  updateInnovationLine(lineId: string, payload: UpdateInnovationLinePayload): Promise<InnovationLine>;
}
