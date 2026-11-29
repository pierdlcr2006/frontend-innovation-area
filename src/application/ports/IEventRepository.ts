import type { InnovationEvent, EventEdition, EventEditionListItem } from '@domain/entities/event';
import type { EventCall, EventChallenge, EventCallSummary, EventChallengeSummary } from '@domain/entities/event-scope';
import type { PageResponse } from '@shared/pagination';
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

export interface IEventRepository {
  getCover(kind: 'edition' | 'call', id: string, signal?: AbortSignal): Promise<Blob>;
  listEvents(signal?: AbortSignal): Promise<InnovationEvent[]>;
  createEvent(payload: CreateEventPayload): Promise<InnovationEvent>;
  updateEvent(eventId: string, payload: UpdateEventPayload): Promise<InnovationEvent>;
  searchEditions(params: EventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>>;
  searchPublicEditions(params: PublicEventEditionSearchParams, signal?: AbortSignal): Promise<PageResponse<EventEditionListItem>>;
  createEdition(eventId: string, payload: CreateEventEditionPayload): Promise<EventEdition>;
  updateEdition(eventId: string, editionId: string, payload: UpdateEventEditionPayload): Promise<EventEdition>;
  changeEditionStatus(eventId: string, editionId: string, status: string): Promise<EventEdition>;

  // ── Convocatorias (calls) ──
  listCalls(editionId: string, signal?: AbortSignal): Promise<EventCall[]>;
  createCall(editionId: string, payload: CreateCallPayload): Promise<EventCall>;
  updateCall(editionId: string, callId: string, payload: UpdateCallPayload): Promise<EventCall>;
  changeCallStatus(editionId: string, callId: string, status: string): Promise<EventCall>;
  searchCalls(params: SearchCallsParams, signal?: AbortSignal): Promise<PageResponse<EventCallSummary>>;

  // ── Retos (challenges) ──
  listChallenges(editionId: string, signal?: AbortSignal): Promise<EventChallenge[]>;
  createChallenge(editionId: string, payload: CreateChallengePayload): Promise<EventChallenge>;
  updateChallenge(editionId: string, challengeId: string, payload: CreateChallengePayload): Promise<EventChallenge>;
  changeChallengeStatus(editionId: string, challengeId: string, status: string): Promise<EventChallenge>;
  searchChallenges(params: SearchChallengesParams, signal?: AbortSignal): Promise<PageResponse<EventChallengeSummary>>;
}
