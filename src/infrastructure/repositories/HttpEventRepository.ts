import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { InnovationEvent } from '@domain/entities/event';
import type { IEventRepository } from '@application/ports/IEventRepository';
import type { CreateEventPayload } from '@application/dtos';

const EVENTS_PATH = '/v1/events';

export class HttpEventRepository implements IEventRepository {
  listEvents(signal?: AbortSignal): Promise<InnovationEvent[]> {
    return apiRequest<InnovationEvent[]>(EVENTS_PATH, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createEvent(payload: CreateEventPayload): Promise<InnovationEvent> {
    return apiRequest<InnovationEvent>(EVENTS_PATH, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }
}
