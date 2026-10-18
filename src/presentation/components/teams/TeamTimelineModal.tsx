import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { AdminSelectField } from '../admin/AdminSelectField';
import { useTeamTimeline } from '../../hooks/teams/useTeamTimeline';
import { TEAM_ACTIVITY_COPY, TEAM_ACTIVITY_TYPE_OPTIONS } from './teamActivityMeta';

const ALL = '__ALL__';

function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
}

interface TeamTimelineModalProps {
  team: { id: string; name: string } | null;
  onOpenChange: (open: boolean) => void;
}

export function TeamTimelineModal({ team, onOpenChange }: TeamTimelineModalProps) {
  const timeline = useTeamTimeline(team?.id ?? null);
  const memberOptions = [{ value: ALL, label: 'Todo el equipo' }, ...timeline.members.map((m) => ({ value: m.userId ?? m.user.id, label: m.user.fullName }))];
  const typeOptions = [{ value: ALL, label: 'Todos los movimientos' }, ...TEAM_ACTIVITY_TYPE_OPTIONS];
  const fieldClass = 'h-[42px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]';
  const memberName = (id?: string | null) => timeline.members.find((m) => (m.userId ?? m.user.id) === id)?.user.fullName;

  return (
    <Modal open={Boolean(team)} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[720px] p-0">
        <ModalHeader data-modal-step className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="inline-flex items-center gap-2 text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            <History size={20} aria-hidden="true" /> Línea de tiempo
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Movimientos del equipo {team?.name ?? ''}: altas, invitaciones, roles y proyectos.
          </ModalDescription>
        </ModalHeader>

        <div data-modal-step className="grid grid-cols-1 gap-[var(--space-3)] border-b border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-4)] sm:grid-cols-2">
          <AdminSelectField label="Integrante" value={timeline.memberId || ALL} options={memberOptions} onChange={(v) => timeline.setMemberId(v === ALL ? '' : v)} triggerClassName={fieldClass} labelClassName="font-semibold" />
          <AdminSelectField label="Tipo de movimiento" value={timeline.type || ALL} options={typeOptions} onChange={(v) => timeline.setType(v === ALL ? '' : v)} triggerClassName={fieldClass} labelClassName="font-semibold" />
        </div>

        <div data-modal-step className="max-h-[56vh] overflow-y-auto px-[var(--space-6)] py-[var(--space-5)]" data-testid="team-timeline">
          {timeline.isLoading ? (
            <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : timeline.error ? (
            <p role="alert" className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--color-danger)]">{timeline.error}</p>
          ) : timeline.items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-[var(--space-8)] text-center">
              <History size={24} className="text-[var(--text-muted)]" aria-hidden="true" />
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">Sin movimientos</p>
              <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">No hay registros con los filtros elegidos.</p>
            </div>
          ) : (
            <ol className="relative ml-4 border-l border-[var(--border-default)]">
              {timeline.items.map((item) => {
                const copy = TEAM_ACTIVITY_COPY[item.type] ?? { label: item.type, icon: <History size={15} aria-hidden="true" /> };
                const target = memberName(item.targetUserId);
                return (
                  <li key={item.id} className="relative pb-[var(--space-5)] pl-[var(--space-6)] last:pb-0">
                    <span className="absolute -left-4 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--color-brand-500)]">{copy.icon}</span>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{copy.label}</p>
                      <time className="text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]" dateTime={item.occurredAt}>{formatDateTime(item.occurredAt)}</time>
                    </div>
                    <p className="mt-0.5 text-[length:var(--text-sm)] text-[var(--text-secondary)]">{item.description}</p>
                    <p className="mt-0.5 text-[length:var(--text-xs)] text-[var(--text-muted)]">
                      Por {item.actor.fullName}{target ? ` · afecta a ${target}` : ''}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {timeline.totalPages > 1 && (
          <div className="flex items-center justify-between gap-[var(--space-3)] border-t border-[var(--border-subtle)] px-[var(--space-6)] py-[var(--space-3)]">
            <p className="text-[length:var(--text-xs)] font-semibold tabular-nums text-[var(--text-muted)]">Página {timeline.page + 1} de {timeline.totalPages} · {timeline.totalElements} movimientos</p>
            <div className="flex gap-[var(--space-2)]">
              <Button variant="ghost" size="sm" disabled={timeline.page === 0} onClick={() => timeline.setPage((p) => p - 1)} className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:opacity-50"><ChevronLeft size={14} aria-hidden="true" /> Anterior</Button>
              <Button variant="ghost" size="sm" disabled={timeline.page >= timeline.totalPages - 1} onClick={() => timeline.setPage((p) => p + 1)} className="min-h-9 gap-1 rounded-full border border-[var(--border-default)] px-[var(--space-3)] normal-case disabled:opacity-50">Siguiente <ChevronRight size={14} aria-hidden="true" /></Button>
            </div>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
