import { FileText } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { sourceTypeLabel } from './intelligenceLabels';
import type { ChatSource } from '@domain';

interface IntelligenceSourceListProps {
  sources: ChatSource[];
}

/**
 * Lista compacta de fuentes citadas por el asistente RAG (fragmentos de
 * conocimiento recuperados para fundamentar la respuesta).
 */
export function IntelligenceSourceList({ sources }: IntelligenceSourceListProps) {
  if (sources.length === 0) return null;

  return (
    <div className="mt-[var(--space-3)] space-y-[var(--space-2)]">
      <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
        <FileText size={12} aria-hidden="true" />
        Fuentes ({sources.length})
      </p>
      <div className="space-y-[var(--space-2)]">
        {sources.map((source) => (
          <div
            key={source.chunkId}
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]"
          >
            <div className="flex items-center justify-between gap-[var(--space-2)]">
              <span className="truncate text-[length:var(--text-xs)] font-black text-[var(--text-primary)]">
                {source.applicationTitle}
              </span>
              <Badge variant="role" size="sm" appearance="soft">{sourceTypeLabel(source.sourceType)}</Badge>
            </div>
            <p className="mt-1 line-clamp-2 text-[length:var(--text-xs)] font-medium leading-5 text-[var(--text-muted)]">
              {source.snippet}
            </p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--text-disabled)]">
              {source.sourceName}
              {source.pageNumber ? ` · Pág. ${source.pageNumber}` : ''}
              {` · Relevancia ${(source.score * 100).toFixed(0)}%`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
