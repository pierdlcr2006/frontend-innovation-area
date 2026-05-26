import { useEffect, useMemo, useState } from 'react';
import { AdminInnovationLineForm } from '../../../components/admin/AdminInnovationLineForm';
import { AdminInnovationLinesList } from '../../../components/admin/AdminInnovationLinesList';
import {
  AdminInnovationLinesToolbar,
  type InnovationLineStatusFilter,
} from '../../../components/admin/AdminInnovationLinesToolbar';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../../../components/ui/Modal';
import { useInnovationLines } from '../hooks/useInnovationLines';
import type { CreateInnovationLinePayload } from '../types';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminInnovationLinesPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InnovationLineStatusFilter>('active');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const innovationLines = useInnovationLines();

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const filteredLines = useMemo(() => {
    const term = search.trim().toLowerCase();
    const statusLines = innovationLines.lines.filter((line) => {
      if (statusFilter === 'active') return line.active;
      if (statusFilter === 'inactive') return !line.active;
      return true;
    });

    if (!term) return statusLines;

    return statusLines.filter((line) => (
      line.code.toLowerCase().includes(term)
      || line.name.toLowerCase().includes(term)
      || (line.description ?? '').toLowerCase().includes(term)
    ));
  }, [innovationLines.lines, search, statusFilter]);

  const handleCreateLine = async (payload: CreateInnovationLinePayload) => {
    const created = await innovationLines.createLine(payload);
    if (created) {
      setFeedback({ type: 'success', message: 'Línea de innovación creada correctamente.' });
      return created;
    }

    setFeedback({
      type: 'error',
      message: innovationLines.error ?? 'No se pudo crear la línea de innovación.',
    });
    return null;
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Consola de Control', href: '/dashboard' },
          { label: 'Líneas de innovación', active: true },
        ]}
        className="pb-20"
      >
      {(feedback || innovationLines.error) && (
        <FeedbackAlert
          type={feedback?.type ?? 'error'}
          message={feedback?.message ?? innovationLines.error ?? 'No pudimos completar la operación.'}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminInnovationLinesToolbar
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        onCreate={() => setIsCreateModalOpen(true)}
        disabled={innovationLines.isMutating}
      />

      <section className="space-y-[var(--space-3)]">
        <div className="flex items-center justify-between gap-[var(--space-3)]">
          <h2 className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">
            Líneas activas
          </h2>
          <span className="rounded-full bg-[var(--surface-subtle)] px-[var(--space-3)] py-[var(--space-1)] text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
            {filteredLines.length} registros
          </span>
        </div>

        <AdminInnovationLinesList
          lines={filteredLines}
          isLoading={innovationLines.isLoading}
        />
      </section>
      </PageWrapper>

      <Modal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <ModalContent className="max-w-[620px]">
          <ModalHeader data-modal-step className="pr-[var(--space-8)]">
            <ModalTitle className="text-[length:var(--text-xl)] font-black">
              Crear línea de innovación
            </ModalTitle>
            <ModalDescription>
              Registra el código, nombre y descripción que usarán los proyectos para su clasificación.
            </ModalDescription>
          </ModalHeader>
          <div data-modal-step className="mt-[var(--space-2)] overflow-y-auto pr-[var(--space-1)]">
            <AdminInnovationLineForm
              isSaving={innovationLines.isMutating}
              onCancel={() => setIsCreateModalOpen(false)}
              onSubmit={handleCreateLine}
              onSuccess={() => setIsCreateModalOpen(false)}
            />
          </div>
        </ModalContent>
      </Modal>
    </>
  );
}
