import { apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { InnovationEvent, EventEdition, EventEditionListItem } from '@domain/entities/event';
import type { PageResponse } from '@shared/pagination';
import type { IEventRepository } from '@application/ports/IEventRepository';
import type { CreateEventPayload, CreateEventEditionPayload, EventEditionSearchParams, PublicEventEditionSearchParams } from '@application/dtos';

const EVENTS_PATH = '/v1/events';

function toQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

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

  searchEditions(params: EventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>> {
    return apiRequest<PageResponse<EventEditionListItem>>(`/v1/event-editions${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  searchPublicEditions(params: PublicEventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>> {
    return apiRequest<PageResponse<EventEditionListItem>>(`/v1/event-editions/public${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createEdition(eventId: string, payload: CreateEventEditionPayload): Promise<EventEdition> {
    return apiRequest<EventEdition>(`${EVENTS_PATH}/${eventId}/editions`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  changeEditionStatus(eventId: string, editionId: string, status: string): Promise<EventEdition> {
    return apiRequest<EventEdition>(`${EVENTS_PATH}/${eventId}/editions/${editionId}/status`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { status },
    });
  }
}
