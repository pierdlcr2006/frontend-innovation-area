import { Database, RefreshCw, Inbox } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../../ui/Modal';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { Spinner } from '../../ui/Spinner';
import { AdminEmptyState } from '../AdminEmptyState';
import { useApplicationKnowledge } from '../../../hooks/admin/useApplicationKnowledge';
import { sourceTypeLabel, formatDateTime } from './intelligenceLabels';

interface IntelligenceKnowledgeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: string | null;
  applicationName: string;
  onReindexed?: (chunksIndexed: number) => void;
  onError?: (message: string) => void;
}

/**
 * Modal del conocimiento indexado de una postulación: lista los fragmentos
 * vectorizados (GET .../knowledge/chunks) y permite reindexarlos
 * (POST .../knowledge/reindex) para el RAG.
 */
export function IntelligenceKnowledgeModal({
  open,
  onOpenChange,
  applicationId,
  applicationName,
  onReindexed,
  onError,
}: IntelligenceKnowledgeModalProps) {
  const knowledge = useApplicationKnowledge(open ? applicationId : null);

  const handleReindex = async () => {
    try {
      const result = await knowledge.reindex();
      if (result) onReindexed?.(result.chunksIndexed);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'No se pudo reindexar el conocimiento.');
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[680px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="inline-flex items-center gap-2 text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            <Database size={20} aria-hidden="true" />
            Conocimiento indexado
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Fragmentos vectorizados de <span className="font-bold text-[var(--text-primary)]">{applicationName}</span> usados por el asistente RAG.
          </ModalDescription>
        </ModalHeader>

        <div className="flex items-center justify-between gap-[var(--space-3)] px-[var(--space-6)] py-[var(--space-4)]">
          <span className="text-[length:var(--text-sm)] font-bold text-[var(--text-secondary)]">
            {knowledge.chunks.length} fragmento{knowledge.chunks.length === 1 ? '' : 's'}
          </span>
          <Button
            type="button"
            variant="navy"
            size="sm"
            onClick={handleReindex}
            disabled={knowledge.isReindexing || !applicationId}
            className="min-h-11 gap-2 rounded-full px-[var(--space-4)] normal-case"
          >
            <RefreshCw size={15} className={knowledge.isReindexing ? 'animate-spin motion-reduce:animate-none' : ''} aria-hidden="true" />
            {knowledge.isReindexing ? 'Reindexando...' : 'Reindexar'}
          </Button>
        </div>

        <div className="max-h-[420px] space-y-[var(--space-2)] overflow-y-auto custom-scrollbar-minimal px-[var(--space-6)] pb-[var(--space-6)]">
          {knowledge.isLoading ? (
            <div className="flex items-center justify-center py-[var(--space-8)]">
              <Spinner size="lg" />
            </div>
          ) : knowledge.chunks.length === 0 ? (
            <AdminEmptyState
              icon={<Inbox size={24} aria-hidden="true" />}
              title="Sin conocimiento indexado"
              description="Esta postulación aún no tiene fragmentos vectorizados. Usa 'Reindexar' para generarlos."
              minHeightClassName="min-h-[220px]"
            />
          ) : (
            knowledge.chunks.map((chunk) => (
              <div
                key={chunk.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]"
              >
                <div className="flex items-center justify-between gap-[var(--space-2)]">
                  <Badge variant="role" size="sm" appearance="soft">{sourceTypeLabel(chunk.sourceType)}</Badge>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-disabled)]">
                    #{chunk.chunkIndex}{chunk.pageNumber ? ` · Pág. ${chunk.pageNumber}` : ''}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-3 text-[length:var(--text-xs)] font-medium leading-5 text-[var(--text-secondary)]">
                  {chunk.snippet}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-disabled)]">
                  {chunk.sourceName} · {chunk.embeddingModel} · {formatDateTime(chunk.indexedAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
