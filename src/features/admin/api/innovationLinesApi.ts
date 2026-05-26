import { apiRequest } from '../../../lib/api';
import type { CreateInnovationLinePayload, InnovationLine } from '../types';

const INNOVATION_LINES_PATH = '/v1/projects/innovation-lines';

export function listInnovationLines(accessToken: string, signal?: AbortSignal): Promise<InnovationLine[]> {
  return apiRequest<InnovationLine[]>(INNOVATION_LINES_PATH, {
    method: 'GET',
    accessToken,
    signal,
  });
}

export function createInnovationLine(
  accessToken: string,
  payload: CreateInnovationLinePayload
): Promise<InnovationLine> {
  return apiRequest<InnovationLine>(INNOVATION_LINES_PATH, {
    method: 'POST',
    accessToken,
    body: payload,
  });
}
