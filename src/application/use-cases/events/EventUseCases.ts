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

export class UpdateEvent {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(eventId: string, payload: UpdateEventPayload): Promise<InnovationEvent> {
    return this.repo.updateEvent(eventId, payload);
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

export class UpdateEventEdition {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(eventId: string, editionId: string, payload: UpdateEventEditionPayload): Promise<EventEdition> {
    return this.repo.updateEdition(eventId, editionId, payload);
  }
}

export class ChangeEditionStatus {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(eventId: string, editionId: string, status: string): Promise<EventEdition> {
    return this.repo.changeEditionStatus(eventId, editionId, status);
  }
}

// ── Convocatorias (calls) ──
export class ListEventCalls {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, signal?: AbortSignal): Promise<EventCall[]> {
    return this.repo.listCalls(editionId, signal);
  }
}

export class CreateEventCall {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, payload: CreateCallPayload): Promise<EventCall> {
    return this.repo.createCall(editionId, payload);
  }
}

export class UpdateEventCall {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, callId: string, payload: UpdateCallPayload): Promise<EventCall> {
    return this.repo.updateCall(editionId, callId, payload);
  }
}

export class ChangeCallStatus {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, callId: string, status: string): Promise<EventCall> {
    return this.repo.changeCallStatus(editionId, callId, status);
  }
}

export class SearchEventCalls {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(params: SearchCallsParams, signal?: AbortSignal): Promise<PageResponse<EventCallSummary>> {
    return this.repo.searchCalls(params, signal);
  }
}

// ── Retos (challenges) ──
export class ListEventChallenges {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, signal?: AbortSignal): Promise<EventChallenge[]> {
    return this.repo.listChallenges(editionId, signal);
  }
}

export class UpdateEventChallenge {
  private readonly repository: IEventRepository;

  constructor(repository: IEventRepository) {
    this.repository = repository;
  }

  execute(editionId: string, challengeId: string, payload: CreateChallengePayload): Promise<EventChallenge> {
    return this.repository.updateChallenge(editionId, challengeId, payload);
  }
}

export class CreateEventChallenge {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, payload: CreateChallengePayload): Promise<EventChallenge> {
    return this.repo.createChallenge(editionId, payload);
  }
}

export class ChangeChallengeStatus {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(editionId: string, challengeId: string, status: string): Promise<EventChallenge> {
    return this.repo.changeChallengeStatus(editionId, challengeId, status);
  }
}

export class SearchEventChallenges {
  private readonly repo: IEventRepository;
  constructor(repo: IEventRepository) { this.repo = repo; }
  execute(params: SearchChallengesParams, signal?: AbortSignal): Promise<PageResponse<EventChallengeSummary>> {
    return this.repo.searchChallenges(params, signal);
  }
}

export class GetEventCover {
  private readonly repository: IEventRepository;

  constructor(repository: IEventRepository) {
    this.repository = repository;
  }

  execute(kind: 'edition' | 'call', id: string, signal?: AbortSignal): Promise<Blob> {
    return this.repository.getCover(kind, id, signal);
  }
}
