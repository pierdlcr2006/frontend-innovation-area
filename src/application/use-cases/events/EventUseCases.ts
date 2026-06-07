import type { InnovationEvent, EventEdition, EventEditionListItem } from '@domain/entities/event';
import type { PageResponse } from '@shared/pagination';
import type { IEventRepository } from '@application/ports/IEventRepository';
import type { CreateEventPayload, CreateEventEditionPayload, EventEditionSearchParams, PublicEventEditionSearchParams } from '@application/dtos';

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

export class SearchEventEditions {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(params: EventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>> {
    return this.repo.searchEditions(params, signal);
  }
}

export class SearchPublicEventEditions {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(params: PublicEventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>> {
    return this.repo.searchPublicEditions(params, signal);
  }
}

export class CreateEventEdition {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(eventId: string, payload: CreateEventEditionPayload): Promise<EventEdition> {
    return this.repo.createEdition(eventId, payload);
  }
}

export class ChangeEditionStatus {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(eventId: string, editionId: string, status: string): Promise<EventEdition> {
    return this.repo.changeEditionStatus(eventId, editionId, status);
  }
}
