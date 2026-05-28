import { useEffect, useMemo, useState } from 'react';
import { AdminTable } from '../../../components/admin/AdminTable';
import { AdminFormModal } from '../../../components/admin/AdminFormModal';
import {
  AdminInnovationLinesToolbar,
  type InnovationLineStatusFilter,
} from '../../../components/admin/AdminInnovationLinesToolbar';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../../components/ui/FeedbackAlert';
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

      <AdminTable
        type="innovation_lines"
        items={filteredLines}
        isLoading={innovationLines.isLoading}
        isCompact={false}
      />
      </PageWrapper>

      <AdminFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        type="innovation_line"
        isSaving={innovationLines.isMutating}
        onSubmit={handleCreateLine}
      />
    </>
  );
}
