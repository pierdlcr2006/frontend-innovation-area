import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Badge } from '../ui/Badge';
import type { EventEditionListItem } from '@domain';

interface EventEditionDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  edition: EventEditionListItem | null;
}

const START_OF_TODAY = new Date(new Date().setHours(0, 0, 0, 0)).getTime();

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

// Una edición es pasada si su fecha de fin es anterior a hoy.
function isPast(endDate?: string | null): boolean {
  const end = endDate ? new Date(endDate).getTime() : NaN;
  return !Number.isNaN(end) && end < START_OF_TODAY;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <div className="mt-1 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

export function EventEditionDetailModal({ open, onOpenChange, edition }: EventEditionDetailModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Detalle de la edición
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Información de la edición y su evento.
          </ModalDescription>
        </ModalHeader>

        {edition && (
          <div className="px-[var(--space-6)] py-[var(--space-5)]">
            <div className="mb-[var(--space-4)] flex flex-wrap items-center gap-[var(--space-2)]">
              <span className="text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{edition.event.name}</span>
              <Badge variant="neutral" size="sm" appearance="soft">{edition.status}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Nombre de la edición">{edition.name}</Field>
              </div>
              <Field label="Año">{edition.year}</Field>
              <Field label="Periodo">{edition.period}</Field>
              <Field label="Fecha de inicio">{formatDate(edition.startDate)}</Field>
              <Field label="Fecha de fin">{formatDate(edition.endDate)}</Field>
              <div className="sm:col-span-2">
                <Field label="Vigencia">
                  {isPast(edition.endDate) ? (
                    <Badge variant="neutral" size="sm" appearance="soft">Pasada</Badge>
                  ) : (
                    <Badge variant="success" size="sm" appearance="soft">Vigente</Badge>
                  )}
                </Field>
              </div>
            </div>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
