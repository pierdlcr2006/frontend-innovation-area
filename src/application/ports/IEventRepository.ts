import type { InnovationEvent } from '@domain/entities/event';
import type { CreateEventPayload } from '@application/dtos';

export interface IEventRepository {
  listEvents(signal?: AbortSignal): Promise<InnovationEvent[]>;
  createEvent(payload: CreateEventPayload): Promise<InnovationEvent>;
}
