import { apiBlobRequest, apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type { InnovationEvent, EventEdition, EventEditionListItem } from '@domain/entities/event';
import type { EventCall, EventChallenge, EventCallSummary, EventChallengeSummary } from '@domain/entities/event-scope';
import type { PageResponse } from '@shared/pagination';
import type { IEventRepository } from '@application/ports/IEventRepository';
import type {
  CreateEventPayload,
  UpdateEventPayload,
  CreateEventEditionPayload,
  UpdateEventEditionPayload,
  EventEditionSearchParams,
  PublicEventEditionSearchParams,
  CreateCallPayload,
  UpdateCallPayload,
  CreateChallengePayload,
  SearchChallengesParams,
  SearchCallsParams,
} from '@application/dtos';

const EVENTS_PATH = '/v1/events';
const EDITIONS_PATH = '/v1/event-editions';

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

function eventFormBody({ cover, ...fields }: { cover?: File }) {
  if (!cover) return fields;
  const form = new FormData();
  form.append('data', new Blob([JSON.stringify(fields)], { type: 'application/json' }));
  form.append('cover', cover);
  return form;
}

export class HttpEventRepository implements IEventRepository {
  getCover(kind: 'edition' | 'call', id: string, signal?: AbortSignal): Promise<Blob> {
    const path = kind === 'edition' ? EDITIONS_PATH : '/v1/event-calls';
    return apiBlobRequest(`${path}/${encodeURIComponent(id)}/cover`, {
      accessToken: getAccessToken(), headers: { Accept: 'image/jpeg' }, signal,
    });
  }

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

  updateEvent(eventId: string, payload: UpdateEventPayload): Promise<InnovationEvent> {
    return apiRequest<InnovationEvent>(`${EVENTS_PATH}/${eventId}`, {
      method: 'PUT',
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
      body: eventFormBody(payload),
    });
  }

  updateEdition(eventId: string, editionId: string, payload: UpdateEventEditionPayload): Promise<EventEdition> {
    return apiRequest<EventEdition>(`${EVENTS_PATH}/${eventId}/editions/${editionId}`, {
      method: 'PUT',
      accessToken: getAccessToken(),
      body: eventFormBody(payload),
    });
  }

  changeEditionStatus(eventId: string, editionId: string, status: string): Promise<EventEdition> {
    return apiRequest<EventEdition>(`${EVENTS_PATH}/${eventId}/editions/${editionId}/status`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { status },
    });
  }

  // ── Convocatorias (calls) ──
  listCalls(editionId: string, signal?: AbortSignal): Promise<EventCall[]> {
    return apiRequest<EventCall[]>(`${EDITIONS_PATH}/${editionId}/calls`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createCall(editionId: string, payload: CreateCallPayload): Promise<EventCall> {
    return apiRequest<EventCall>(`${EDITIONS_PATH}/${editionId}/calls`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: eventFormBody(payload),
    });
  }

  updateCall(editionId: string, callId: string, payload: UpdateCallPayload): Promise<EventCall> {
    return apiRequest<EventCall>(`${EDITIONS_PATH}/${editionId}/calls/${callId}`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: eventFormBody(payload),
    });
  }

  changeCallStatus(editionId: string, callId: string, status: string): Promise<EventCall> {
    return apiRequest<EventCall>(`${EDITIONS_PATH}/${editionId}/calls/${callId}/status`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { status },
    });
  }

  searchCalls(params: SearchCallsParams, signal?: AbortSignal): Promise<PageResponse<EventCallSummary>> {
    return apiRequest<PageResponse<EventCallSummary>>(`/v1/event-calls${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  // ── Retos (challenges) ──
  listChallenges(editionId: string, signal?: AbortSignal): Promise<EventChallenge[]> {
    return apiRequest<EventChallenge[]>(`${EDITIONS_PATH}/${editionId}/challenges`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createChallenge(editionId: string, payload: CreateChallengePayload): Promise<EventChallenge> {
    return apiRequest<EventChallenge>(`${EDITIONS_PATH}/${editionId}/challenges`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: payload,
    });
  }

  updateChallenge(editionId: string, challengeId: string, payload: CreateChallengePayload): Promise<EventChallenge> {
    return apiRequest<EventChallenge>(`${EDITIONS_PATH}/${editionId}/challenges/${challengeId}`, {
      method: 'PATCH', accessToken: getAccessToken(), body: payload,
    });
  }

  changeChallengeStatus(editionId: string, challengeId: string, status: string): Promise<EventChallenge> {
    return apiRequest<EventChallenge>(`${EDITIONS_PATH}/${editionId}/challenges/${challengeId}/status`, {
      method: 'PATCH',
      accessToken: getAccessToken(),
      body: { status },
    });
  }

  searchChallenges(params: SearchChallengesParams, signal?: AbortSignal): Promise<PageResponse<EventChallengeSummary>> {
    return apiRequest<PageResponse<EventChallengeSummary>>(`/v1/event-challenges${toQueryString(params)}`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }
}
