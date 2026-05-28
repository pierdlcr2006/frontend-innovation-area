import { Tag, UsersRound } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AdminTeamDetail, AdminTeamSummary } from '../../features/admin/types';
import { Badge } from '../ui/Badge';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';

type AdminTeamDetailModalProps = {
  open: boolean;
  team: AdminTeamDetail | AdminTeamSummary | null;
  isLoading: boolean;
  error?: string | null;
  onOpenChange: (open: boolean) => void;
};

function DetailCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-[var(--space-4)] shadow-[var(--shadow-xs)]">
      <div className="mb-[var(--space-3)] flex items-center gap-[var(--space-3)]">
        <span className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] text-[var(--text-inverse)]">
          {icon}
        </span>
        <h3 className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function DetailField({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold text-[var(--text-primary)]">
        {value ?? 'No registrado'}
      </p>
    </div>
  );
}

export function AdminTeamDetailModal({
  open,
  team,
  isLoading,
  error,
  onOpenChange,
}: AdminTeamDetailModalProps) {
  const normalizedStatus = (team?.status ?? 'ACTIVE').toUpperCase();

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[90vh] max-w-3xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-base)] p-0 shadow-[var(--shadow-modal)]">
        <ModalHeader className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-[var(--space-6)] py-[var(--space-5)] pr-[calc(var(--space-16)+var(--space-8))]">
          <ModalTitle className="text-lg font-black text-[var(--text-primary)]">
            {team?.name ?? 'Detalle de team'}
          </ModalTitle>
          <ModalDescription className="mt-1 text-sm text-[var(--text-muted)]">
            {team?.description || 'Información base del team de colaboración institucional.'}
          </ModalDescription>
        </ModalHeader>

        <div className="max-h-[calc(90vh-128px)] space-y-[var(--space-4)] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]">
          {isLoading ? (
            <p className="text-sm font-bold text-[var(--text-muted)]">Cargando detalle...</p>
          ) : error ? (
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-[var(--space-4)] text-sm font-bold text-[var(--color-danger)]">
              {error}
            </div>
          ) : team ? (
            <>
              <DetailCard title="Información institucional" icon={<UsersRound size={16} aria-hidden="true" />}>
                <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
                  <DetailField label="Sede" value={team.campusCode} />
                  <DetailField label="Estado" value={normalizedStatus} />
                </div>
              </DetailCard>

              <DetailCard title="Tags" icon={<Tag size={16} aria-hidden="true" />}>
                {team.tags?.length ? (
                  <div className="flex flex-wrap gap-[var(--space-2)]">
                    {team.tags.map((tag) => (
                      <Badge key={tag} variant="neutral" className="bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] text-xs font-black">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-[var(--text-muted)]">Sin tags registrados.</p>
                )}
              </DetailCard>

            </>
          ) : (
            <p className="text-center text-sm font-bold text-[var(--text-muted)]">Selecciona un team para ver su detalle.</p>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
