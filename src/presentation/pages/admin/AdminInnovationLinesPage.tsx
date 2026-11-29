import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile, isTablet } from 'react-device-detect';
import { AdminTable } from '../../components/admin/AdminTable';
import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { AdminToolbar } from '../../components/admin/AdminToolbar';
import { InnovationLineEditModal } from '../../components/admin/innovation/InnovationLineEditModal';

type InnovationLineStatusFilter = 'all' | 'active' | 'inactive';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useInnovationLines } from '../../hooks/admin/useInnovationLines';
import { translateInnovationLineError } from '@shared/errorMessages';
import type { CreateInnovationLinePayload, UpdateInnovationLinePayload } from '@application/dtos';
import type { InnovationLine } from '@domain';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function AdminInnovationLinesPage() {
  const isNarrow = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InnovationLineStatusFilter>('active');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const innovationLines = useInnovationLines();
  const [editTarget, setEditTarget] = useState<InnovationLine | null>(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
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
    try {
      const created = await innovationLines.createLine(payload);
      if (created) {
        setFeedback({ type: 'success', message: 'Línea de innovación creada correctamente.' });
        return created;
      }
      // Guard: close modal and show generic error
      setIsCreateModalOpen(false);
      setFeedback({ type: 'error', message: 'No se pudo crear la línea. Intenta de nuevo.' });
      return null;
    } catch (error) {
      // Close modal so the FeedbackAlert is visible to the user
      setIsCreateModalOpen(false);
      // Translate the API error into a user-friendly Spanish message
      setFeedback({ type: 'error', message: translateInnovationLineError(error) });
      return null;
    }
  };

  const handleUpdateLine = async (lineId: string, payload: UpdateInnovationLinePayload) => {
    try {
      await innovationLines.updateLine(lineId, payload);
      setFeedback({ type: 'success', message: 'Línea de innovación actualizada.' });
      return true;
    } catch (error) {
      setEditTarget(null);
      setFeedback({ type: 'error', message: translateInnovationLineError(error) });
      return false;
    }
  };

  return (
    <>
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Líneas de innovación', active: true },
        ]}
        className="pb-20"
      >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <AdminToolbar
        search={{
          ariaLabel: 'Buscar líneas de innovación',
          value: search,
          placeholder: 'Buscar por código, nombre o descripción',
          onChange: setSearch,
        }}
        filters={[
          {
            ariaLabel: 'Filtrar líneas por estado',
            value: statusFilter,
            placeholder: 'Estado',
            options: [
              { value: 'all', label: 'Todos los estados' },
              { value: 'active', label: 'Activas' },
              { value: 'inactive', label: 'Inactivas' },
            ],
            onChange: (value) => setStatusFilter(value as InnovationLineStatusFilter),
          },
        ]}
        actionLabel="Crear línea"
        actionClassName="mentor-raised-action mentor-raised-action--navy"
        onAction={() => setIsCreateModalOpen(true)}
        actionDisabled={innovationLines.isMutating}
      />

      <AdminTable
        type="innovation_lines"
        items={filteredLines}
        isLoading={innovationLines.isLoading}
        isCompact={isNarrow}
        onEdit={(line) => setEditTarget(line as InnovationLine)}
      />
      </PageWrapper>

      <AdminFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        type="innovation_line"
        isSaving={innovationLines.isMutating}
        onSubmit={handleCreateLine}
      />

      <InnovationLineEditModal
        line={editTarget}
        isSaving={innovationLines.isMutating}
        onOpenChange={(open) => { if (!open) setEditTarget(null); }}
        onSubmit={handleUpdateLine}
      />
    </>
  );
}
