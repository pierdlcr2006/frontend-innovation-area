import { apiRequest, getApiUrl } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';
import type {
  ChatSession,
  ChatMessage,
  ChatSource,
  ProjectKnowledgeChunk,
  ProjectKnowledgeReindex,
} from '@domain/entities/intelligence';
import type {
  IIntelligenceRepository,
  ChatStreamHandlers,
} from '@application/ports/IIntelligenceRepository';
import type { StartChatSessionInput, StreamChatInput } from '@application/dtos';

const CHAT_PATH = '/v1/intelligence/chat';
const KNOWLEDGE_PATH = (projectId: string) => `/v1/intelligence/projects/${projectId}/knowledge`;

// Forma cruda de cada evento SSE del stream RAG (mapea ChatStreamEventResponse).
type ChatStreamEventWire = {
  type: 'token' | 'sources' | 'done' | 'error';
  token?: string | null;
  sources?: ChatSource[] | null;
  messageId?: string | null;
  error?: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'No pudimos generar la respuesta del asistente.';
}

export class HttpIntelligenceRepository implements IIntelligenceRepository {
  listSessions(projectId?: string, signal?: AbortSignal): Promise<ChatSession[]> {
    const path = projectId 
      ? `/v1/intelligence/projects/${projectId}/chat/sessions`
      : `${CHAT_PATH}/sessions`;
    return apiRequest<ChatSession[]>(path, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  createSession(projectId: string, input: StartChatSessionInput): Promise<ChatSession> {
    return apiRequest<ChatSession>(`/v1/intelligence/projects/${projectId}/chat/sessions`, {
      method: 'POST',
      accessToken: getAccessToken(),
      body: input.title ? { title: input.title } : {},
    });
  }

  listMessages(sessionId: string, signal?: AbortSignal): Promise<ChatMessage[]> {
    return apiRequest<ChatMessage[]>(`${CHAT_PATH}/sessions/${sessionId}/messages`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  /**
   * El endpoint de streaming es un POST que produce `text/event-stream`, por lo
   * que no se puede usar el `EventSource` nativo (solo soporta GET). Se consume
   * con `fetch` + lectura incremental del `ReadableStream`, parseando los marcos
   * SSE (`event:` / `data:` separados por línea en blanco) manualmente.
   */
  streamAnswer(sessionId: string, input: StreamChatInput, handlers: ChatStreamHandlers): () => void {
    const controller = new AbortController();

    const dispatch = (rawEvent: string) => {
      const dataLines = rawEvent
        .split('\n')
        .map((line) => line.replace(/\r$/, ''))
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).replace(/^ /, ''));

      if (dataLines.length === 0) return;

      let payload: ChatStreamEventWire;
      try {
        payload = JSON.parse(dataLines.join('\n')) as ChatStreamEventWire;
      } catch {
        return;
      }

      switch (payload.type) {
        case 'token':
          handlers.onToken(payload.token ?? '');
          break;
        case 'sources':
          handlers.onSources(payload.sources ?? []);
          break;
        case 'done':
          handlers.onDone(payload.messageId ?? '');
          break;
        case 'error':
          handlers.onError(payload.error ?? 'El asistente no pudo completar la respuesta.');
          break;
      }
    };

    const run = async () => {
      try {
        const response = await fetch(getApiUrl(`${CHAT_PATH}/sessions/${sessionId}/messages/stream`), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
          },
          body: JSON.stringify(input),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          let message = 'No pudimos generar la respuesta del asistente.';
          try {
            const data = await response.json();
            message = data?.message ?? message;
          } catch {
            // sin cuerpo JSON de error: se conserva el mensaje por defecto
          }
          handlers.onError(message);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let separator = buffer.indexOf('\n\n');
          while (separator !== -1) {
            const rawEvent = buffer.slice(0, separator);
            buffer = buffer.slice(separator + 2);
            dispatch(rawEvent);
            separator = buffer.indexOf('\n\n');
          }
        }

        if (buffer.trim()) dispatch(buffer);
      } catch (error) {
        if (controller.signal.aborted) return;
        handlers.onError(getErrorMessage(error));
      }
    };

    void run();

    return () => controller.abort();
  }

  listKnowledgeChunks(projectId: string, signal?: AbortSignal): Promise<ProjectKnowledgeChunk[]> {
    return apiRequest<ProjectKnowledgeChunk[]>(`${KNOWLEDGE_PATH(projectId)}/chunks`, {
      method: 'GET',
      accessToken: getAccessToken(),
      signal,
    });
  }

  reindexKnowledge(projectId: string): Promise<ProjectKnowledgeReindex> {
    return apiRequest<ProjectKnowledgeReindex>(`${KNOWLEDGE_PATH(projectId)}/reindex`, {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }
}
