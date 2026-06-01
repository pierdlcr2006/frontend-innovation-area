import type { InnovationLine } from '../entities/project';
import type { CreateInnovationLinePayload } from './inputs';

export interface IInnovationLineRepository {
  listInnovationLines(signal?: AbortSignal): Promise<InnovationLine[]>;
  createInnovationLine(payload: CreateInnovationLinePayload): Promise<InnovationLine>;
}
