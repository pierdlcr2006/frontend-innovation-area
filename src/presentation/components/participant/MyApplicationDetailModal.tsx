import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { ApplicationStatusBadge, applicationOriginText } from '../admin/AdminStatusBadge';
import { getInnovationLineLabel } from '@shared/utils';
import type { ApplicationSummary } from '@domain';

interface MyApplicationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ApplicationSummary | null;
}

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <div className="mt-1 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

export function MyApplicationDetailModal({ open, onOpenChange, application }: MyApplicationDetailModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[600px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Detalle de la postulación
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Información de tu postulación.
          </ModalDescription>
        </ModalHeader>

        {application && (
          <div className="px-[var(--space-6)] py-[var(--space-5)]">
            <div className="mb-[var(--space-4)] flex flex-wrap items-center gap-[var(--space-2)]">
              <span className="rounded-full bg-[var(--color-brand-100)] px-[var(--space-3)] py-1 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-brand-600)]">
                {applicationOriginText(application.originType)}
              </span>
              <span className="text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{application.title}</span>
              <ApplicationStatusBadge status={application.status} size="sm" />
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
              <Field label="Sede">{application.campusCode || 'Sin sede'}</Field>
              <Field label="Carrera">{application.careerCode || 'Sin carrera'}</Field>
              <Field label="Línea de innovación">
                {application.innovationLineCode ? getInnovationLineLabel(application.innovationLineCode) : 'Ninguna'}
              </Field>
              <Field label="Equipo / Documentos">{application.memberCount} · {application.documentCount}</Field>
              <Field label="Creada">{formatDate(application.createdAt)}</Field>
              <Field label="Enviada">{formatDate(application.submittedAt)}</Field>
            </div>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
