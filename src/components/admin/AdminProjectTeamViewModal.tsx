import { Users, Info } from 'lucide-react';
import type { AdminProjectSummary } from '../../features/admin/types';
import { useProjectAssignedTeam } from '../../features/admin/hooks/useProjectAssignedTeam';
import { AdminEmptyState } from './AdminEmptyState';
import { AdminStatusBadge } from './AdminStatusBadge';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '../ui/Modal';
import { Loading } from '../ui/Spinner';

interface AdminProjectTeamViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: AdminProjectSummary | null;
}

export function AdminProjectTeamViewModal({
  open,
  onOpenChange,
  project,
}: AdminProjectTeamViewModalProps) {
  const { assignedTeam, isLoading, isUnlinking, error, unlink, reset } = useProjectAssignedTeam(project, open);

  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      reset();
    }
  };

  const handleUnlinkTeam = async () => {
    const ok = await unlink();
    if (ok) {
      handleOpenChange(false); // Close modal on success
    }
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent className="max-w-[600px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Equipo Asignado
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Proyecto: <span className="text-[var(--text-primary)] font-bold">{project?.name}</span>
          </ModalDescription>
        </ModalHeader>

        <div className="p-[var(--space-6)] min-h-[200px]">
          {isLoading ? (
            <Loading message="Buscando equipo asignado..." className="py-12" />
          ) : error ? (
            <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--color-danger)] font-medium">
              <Info size={18} />
              {error}
            </div>
          ) : !assignedTeam ? (
            <AdminEmptyState
              icon={<Users size={24} aria-hidden="true" />}
              title="Sin equipo asignado"
              description="Este proyecto no está vinculado a ningún equipo actualmente."
              minHeightClassName="min-h-[160px]"
            />
          ) : (
            <div className="space-y-[var(--space-5)]">
              {/* Team basic info */}
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] p-[var(--space-4)] bg-[var(--surface-subtle)]/50">
                <div className="flex items-start justify-between">
                  <h3 className="text-[length:var(--text-xl)] font-black text-[var(--text-primary)]">
                    {assignedTeam.name}
                  </h3>
                  {assignedTeam.status && (
                    <AdminStatusBadge status={assignedTeam.status} size="sm" />
                  )}
                </div>
                {assignedTeam.description && (
                  <p className="mt-[var(--space-2)] text-[length:var(--text-sm)] font-semibold text-[var(--text-secondary)] leading-5">
                    {assignedTeam.description}
                  </p>
                )}
                {assignedTeam.campusCode && (
                  <div className="mt-[var(--space-3)] flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">
                      Sede:
                    </span>
                    <Badge variant="neutral" size="sm" appearance="soft">
                      {assignedTeam.campusCode}
                    </Badge>
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={isUnlinking}
                    onClick={handleUnlinkTeam}
                    className="min-h-11 rounded-full px-5 normal-case font-black text-xs shadow-[var(--shadow-xs)]"
                  >
                    {isUnlinking ? 'Desasignando...' : 'Desasignar equipo'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
