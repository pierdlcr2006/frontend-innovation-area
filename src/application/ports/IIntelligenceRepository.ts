import type {
  ChatSession,
  ChatMessage,
  ChatSource,
  ProjectKnowledgeChunk,
  ProjectKnowledgeReindex,
} from '@domain/entities/intelligence';
import type { StartChatSessionInput, StreamChatInput } from '@application/dtos';

/**
 * Callbacks de consumo del stream RAG (SSE). Son funciones planas, sin acoplar
 * el contrato a ningún framework: la infraestructura los invoca a medida que
 * llegan los eventos `token` / `sources` / `done` / `error`.
 */
export interface ChatStreamHandlers {
  onToken: (token: string) => void;
  onSources: (sources: ChatSource[]) => void;
  onDone: (messageId: string) => void;
  onError: (message: string) => void;
}

export interface IIntelligenceRepository {
  listSessions(applicationId?: string, signal?: AbortSignal): Promise<ChatSession[]>;
  createSession(applicationId: string, input: StartChatSessionInput): Promise<ChatSession>;
  listMessages(sessionId: string, signal?: AbortSignal): Promise<ChatMessage[]>;
  /**
   * Inicia el streaming de la respuesta del asistente. Devuelve una función para
   * cancelar el stream en curso (abortar la petición).
   */
  streamAnswer(sessionId: string, input: StreamChatInput, handlers: ChatStreamHandlers): () => void;
  listKnowledgeChunks(applicationId: string, signal?: AbortSignal): Promise<ProjectKnowledgeChunk[]>;
  reindexKnowledge(applicationId: string): Promise<ProjectKnowledgeReindex>;
}
