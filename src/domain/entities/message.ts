// Conversación privada del proyecto entre el mentor activo y los integrantes del equipo.

export type ProjectMessageAttachment = {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  downloadPath: string;
};

export type ProjectMessage = {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  attachments: ProjectMessageAttachment[];
};

export type ProjectMessagePage = {
  content: ProjectMessage[];
  nextCursor: string | null;
};
