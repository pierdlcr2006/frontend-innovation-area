export interface KanbanLabel {
  id: string;
  name: string;
  color: string; // Color token, ej: 'var(--color-info)'
  bgColor: string; // Background color token, ej: 'var(--color-info-bg)'
}

export interface KanbanChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface KanbanChecklist {
  id: string;
  title: string;
  items: KanbanChecklistItem[];
}

export interface KanbanComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface KanbanAttachment {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'document' | 'other';
  createdAt: string;
}

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  labels: KanbanLabel[];
  dueDate?: string; // ISO Date String o similar
  isDueSoon?: boolean;
  isOverdue?: boolean;
  isCompleted?: boolean;
  archived?: boolean;
  checklists: KanbanChecklist[];
  comments: KanbanComment[];
  attachments: KanbanAttachment[];
  members: string[]; // User IDs
}

export interface KanbanList {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface KanbanBoard {
  id: string;
  title: string;
  lists: KanbanList[];
  projectId?: string;
  isFavorite?: boolean;
}

export type ProgressWorkspace = { revision: number; boards: KanbanBoard[] };
export type ProgressActivity = { revision: number; actor: string; occurredAt: string };
