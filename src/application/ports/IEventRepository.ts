import type { InnovationEvent, EventEdition, EventEditionListItem } from '@domain/entities/event';
import type { PageResponse } from '@shared/pagination';
import type { CreateEventPayload, CreateEventEditionPayload, EventEditionSearchParams, PublicEventEditionSearchParams } from '@application/dtos';

export interface IEventRepository {
  listEvents(signal?: AbortSignal): Promise<InnovationEvent[]>;
  createEvent(payload: CreateEventPayload): Promise<InnovationEvent>;
  searchEditions(params: EventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>>;
  searchPublicEditions(params: PublicEventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>>;
  createEdition(eventId: string, payload: CreateEventEditionPayload): Promise<EventEdition>;
  changeEditionStatus(eventId: string, editionId: string, status: string): Promise<EventEdition>;
}
