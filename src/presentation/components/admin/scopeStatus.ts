import { Megaphone, Lock, Archive } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// Estados y transiciones del ciclo de vida de convocatorias (calls) y retos
// (challenges): DRAFT → OPEN → CLOSED → ARCHIVED.
export const SCOPE_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  OPEN: 'Abierta',
  CLOSED: 'Cerrada',
  ARCHIVED: 'Archivada',
};

export type ScopeNextAction = { status: string; label: string; icon: LucideIcon };

export const SCOPE_NEXT_ACTION: Record<string, ScopeNextAction | undefined> = {
  DRAFT: { status: 'OPEN', label: 'Abrir', icon: Megaphone },
  OPEN: { status: 'CLOSED', label: 'Cerrar', icon: Lock },
  CLOSED: { status: 'ARCHIVED', label: 'Archivar', icon: Archive },
};
