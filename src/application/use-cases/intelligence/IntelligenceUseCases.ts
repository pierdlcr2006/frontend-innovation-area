import type {
  ChatSession,
  ChatMessage,
  ProjectKnowledgeChunk,
  ProjectKnowledgeReindex,
} from '@domain/entities/intelligence';
import type {
  IIntelligenceRepository,
  ChatStreamHandlers,
} from '@application/ports/IIntelligenceRepository';
import type { StartChatSessionInput, StreamChatInput } from '@application/dtos';

export class ListChatSessions {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(projectId?: string, signal?: AbortSignal): Promise<ChatSession[]> {
    return this.repo.listSessions(projectId, signal);
  }
}

export class CreateChatSession {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(projectId: string, input: StartChatSessionInput): Promise<ChatSession> {
    return this.repo.createSession(projectId, input);
  }
}

export class ListChatMessages {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(sessionId: string, signal?: AbortSignal): Promise<ChatMessage[]> {
    return this.repo.listMessages(sessionId, signal);
  }
}

export class StreamChatAnswer {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(sessionId: string, input: StreamChatInput, handlers: ChatStreamHandlers): () => void {
    return this.repo.streamAnswer(sessionId, input, handlers);
  }
}

export class ListKnowledgeChunks {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(projectId: string, signal?: AbortSignal): Promise<ProjectKnowledgeChunk[]> {
    return this.repo.listKnowledgeChunks(projectId, signal);
  }
}

export class ReindexKnowledge {
  private readonly repo: IIntelligenceRepository;
  constructor(repo: IIntelligenceRepository) { this.repo = repo; }
  execute(projectId: string): Promise<ProjectKnowledgeReindex> {
    return this.repo.reindexKnowledge(projectId);
  }
}
