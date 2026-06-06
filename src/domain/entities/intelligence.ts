// Entidades del agregado Project Intelligence (chat RAG sobre el conocimiento
// indexado de los proyectos de innovación).

export type ChatSessionStatus = 'ACTIVE' | 'ARCHIVED';
export type ChatMessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export type ChatSession = {
  id: string;
  userId: string;
  projectId?: string;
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
  projectId: string;
  projectName: string;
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

// Fragmento vectorizado del conocimiento de un proyecto (índice RAG).
export type ProjectKnowledgeChunk = {
  id: string;
  projectId: string;
  projectName: string;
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

// Resultado de reindexar el conocimiento de un proyecto.
export type ProjectKnowledgeReindex = {
  projectId: string;
  sourcesIndexed: number;
  chunksIndexed: number;
  embeddingModel: string;
  indexedAt: string;
};
