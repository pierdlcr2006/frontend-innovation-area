import type { InnovationEvent } from '@domain/entities/event';
import type { IEventRepository } from '@application/ports/IEventRepository';
import type { CreateEventPayload } from '@application/dtos';

export class ListEvents {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(signal?: AbortSignal): Promise<InnovationEvent[]> {
    return this.repo.listEvents(signal);
  }
}

export class CreateEvent {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(payload: CreateEventPayload): Promise<InnovationEvent> {
    return this.repo.createEvent(payload);
  }
}
