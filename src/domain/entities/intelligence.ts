// Entidades del agregado Application Intelligence (chat RAG sobre el conocimiento
// indexado de las postulaciones — el documento de propuesta subido).

export type ChatSessionStatus = 'ACTIVE' | 'ARCHIVED';
export type ChatMessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export type ChatSession = {
  id: string;
  userId: string;
  applicationId?: string;
  title: string | null;
  status: ChatSessionStatus;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  sessionId: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
};

// Fragmento de conocimiento citado como fuente de una respuesta del asistente.
export type ChatSource = {
  chunkId: string;
  applicationId: string;
  applicationTitle: string;
  sourceType: string;
  sourceId: string;
  sourceName: string;
  submittedBy: string | null;
  submittedByName: string | null;
  submittedAt: string | null;
  pageNumber: number | null;
  chunkIndex: number;
  score: number;
  snippet: string;
};

// Fragmento vectorizado del conocimiento de una postulación (índice RAG).
export type ProjectKnowledgeChunk = {
  id: string;
  applicationId: string;
  applicationTitle: string;
  sourceType: string;
  sourceId: string;
  sourceName: string;
  submittedBy: string | null;
  submittedByName: string | null;
  submittedAt: string | null;
  chunkIndex: number;
  pageNumber: number | null;
  embeddingModel: string;
  indexedAt: string;
  snippet: string;
};

// Resultado de reindexar el conocimiento de una postulación.
export type ProjectKnowledgeReindex = {
  applicationId: string;
  sourcesIndexed: number;
  chunksIndexed: number;
  embeddingModel: string;
  indexedAt: string;
};
