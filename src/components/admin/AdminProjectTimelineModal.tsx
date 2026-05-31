import { useCallback, useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import { listProjectTimeline } from '../../features/admin/api/projectsApi';
import type { AdminProjectSummary } from '../../features/admin/types';
import { useAuthStore } from '../../store/useAuthStore';
import { AdminEmptyState } from './AdminEmptyState';
import { Badge } from '../ui/Badge';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { Loading } from '../ui/Spinner';

interface AdminProjectTimelineModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: AdminProjectSummary | null;
}

export function AdminProjectTimelineModal({
  open,
  onOpenChange,
  project,
}: AdminProjectTimelineModalProps) {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTimeline = useCallback(async (signal?: AbortSignal) => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await listProjectTimeline(accessToken, project.id, signal);
      if (signal?.aborted) return;
      setTimeline(data || []);
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : 'No se pudo cargar la línea de tiempo.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [accessToken, project]);

  useEffect(() => {
    if (open && project) {
      const controller = new AbortController();
      void loadTimeline(controller.signal);
      return () => controller.abort();
    } else {
      setTimeline([]);
      setError(null);
    }
  }, [open, project, loadTimeline]);

  const formatDateTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[780px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Línea de Tiempo del Proyecto
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Historial de eventos y avances del proyecto: <span className="text-[var(--text-primary)] font-bold">{project?.name}</span>.
          </ModalDescription>
        </ModalHeader>

        <div className="max-h-[60vh] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
          <div className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
            <h3 className="text-[length:var(--text-xs)] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
              Eventos Recientes
            </h3>
            <div className="mt-[var(--space-3)] space-y-[var(--space-3)]">
              {isLoading ? (
                <Loading message="Cargando línea de tiempo..." className="py-12" />
              ) : error ? (
                <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--color-danger)] font-medium">
                  {error}
                </div>
              ) : timeline.length === 0 ? (
                <AdminEmptyState
                  icon={<Inbox size={22} aria-hidden="true" />}
                  title="Sin eventos"
                  description="Este proyecto aún no tiene eventos registrados en su línea de tiempo."
                  minHeightClassName="min-h-[200px]"
                />
              ) : (
                timeline.map((event: any) => {
                  const description = event.description || event.eventDescription || 'Sin descripción';
                  const type = event.type || event.eventType || 'INFO';
                  const actorName = event.actor?.fullName || event.triggeredByName || 'Sistema';
                  const actorEmail = event.actor?.institutionalEmail || '';
                  const occurredAt = event.occurredAt || event.createdAt || new Date().toISOString();

                  return (
                    <div
                      key={event.id}
                      className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)] shadow-[var(--shadow-xs)]"
                    >
                      <div className="flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="break-words text-[length:var(--text-sm)] font-black text-[var(--text-primary)]">
                            {description}
                          </p>
                          <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
                            Por: {actorName} {actorEmail ? `(${actorEmail})` : ''}
                          </p>
                          <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-2)]">
                            <Badge variant="role" size="sm" appearance="soft">
                              {type}
                            </Badge>
                            <Badge variant="neutral" size="sm" appearance="soft">
                              {formatDateTime(occurredAt)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
