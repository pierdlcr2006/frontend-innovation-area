import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { InnovationLine } from '@domain/entities/project';
import type { IInnovationLineRepository } from '@application/ports/IInnovationLineRepository';
import type { CreateInnovationLinePayload, UpdateInnovationLinePayload } from '@application/dtos';

const INNOVATION_LINES_PATH = '/v1/projects/innovation-lines';

export class HttpInnovationLineRepository implements IInnovationLineRepository {
  listInnovationLines(signal?: AbortSignal): Promise<InnovationLine[]> {
    return apiRequest<InnovationLine[]>(INNOVATION_LINES_PATH, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createInnovationLine(payload: CreateInnovationLinePayload): Promise<InnovationLine> {
    return apiRequest<InnovationLine>(INNOVATION_LINES_PATH, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  updateInnovationLine(lineId: string, payload: UpdateInnovationLinePayload): Promise<InnovationLine> {
    return apiRequest<InnovationLine>(`${INNOVATION_LINES_PATH}/${lineId}`, {
      method: 'PUT', accessToken: getAccessToken(), body: payload,
    });
  }
}
