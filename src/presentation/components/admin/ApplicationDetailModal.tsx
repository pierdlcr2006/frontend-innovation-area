import { FileText, Users, ClipboardList, ExternalLink } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Loading } from '../ui/Spinner';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { ApplicationStatusBadge, applicationOriginText } from './AdminStatusBadge';
import { getInnovationLineLabel } from '@shared/utils';
import type { ApplicationDetail } from '@domain';

interface ApplicationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ApplicationDetail | null;
  isLoading: boolean;
  action?: React.ReactNode;
  error: string | null;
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

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-[var(--space-2)] inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-secondary)]">
        {icon}
        {title}
      </p>
      {children}
    </div>
  );
}

export function ApplicationDetailModal({ open, onOpenChange, application, isLoading, error, action }: ApplicationDetailModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[720px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Detalle de la postulación
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Información, equipo, documentos y revisiones de la propuesta.
          </ModalDescription>
        </ModalHeader>

        <div className="max-h-[70vh] overflow-y-auto custom-scrollbar-minimal px-[var(--space-6)] py-[var(--space-5)]">
          {isLoading ? (
            <Loading message="Cargando detalle..." className="py-[var(--space-8)]" />
          ) : error ? (
            <FeedbackAlert type="error" message={error} />
          ) : application ? (
            <div className="space-y-[var(--space-5)]">
              <div className="flex flex-wrap items-center gap-[var(--space-2)]">
                <Badge variant="role" size="sm" appearance="soft">{applicationOriginText(application.originType)}</Badge>
                <span className="text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{application.title}</span>
                <ApplicationStatusBadge status={application.status} size="sm" />
              </div>

              {(application.problem || application.solution || application.expectedImpact) && (
                <div className="grid grid-cols-1 gap-[var(--space-3)]">
                  {application.problem && <Field label="Problema">{application.problem}</Field>}
                  {application.solution && <Field label="Solución">{application.solution}</Field>}
                  {application.expectedImpact && <Field label="Impacto esperado">{application.expectedImpact}</Field>}
                </div>
              )}

              <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
                <Field label="Sede">{application.campusCode || 'Sin sede'}</Field>
                <Field label="Carrera">{application.careerCode || 'Sin carrera'}</Field>
                <Field label="Línea de innovación">
                  {application.innovationLineCode ? getInnovationLineLabel(application.innovationLineCode) : 'Ninguna'}
                </Field>
                <Field label="Enviada">{formatDate(application.submittedAt)}</Field>
              </div>

              <Section icon={<Users size={12} aria-hidden="true" />} title={`Equipo (${application.members.length})`}>
                {application.members.length === 0 ? (
                  <p className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin integrantes registrados.</p>
                ) : (
                  <div className="flex flex-wrap gap-[var(--space-2)]">
                    {application.members.map((m) => (
                      <Badge key={m.id} variant="neutral" size="sm" appearance="soft">{m.userId.slice(0, 8)}</Badge>
                    ))}
                  </div>
                )}
              </Section>

              <Section icon={<FileText size={12} aria-hidden="true" />} title={`Documentos (${application.documents.length})`}>
                {application.documents.length === 0 ? (
                  <p className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Sin documentos.</p>
                ) : (
                  <div className="space-y-[var(--space-2)]">
                    {application.documents.map((doc) => (
                      <a
                        key={doc.id}
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] transition-colors hover:bg-[var(--surface-subtle)]/60"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{doc.fileName}</span>
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">{doc.documentType || doc.contentType}</span>
                        </span>
                        <ExternalLink size={15} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </Section>

              <Section icon={<ClipboardList size={12} aria-hidden="true" />} title={`Revisiones (${application.reviews.length})`}>
                {application.reviews.length === 0 ? (
                  <p className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Aún no hay revisiones.</p>
                ) : (
                  <div className="space-y-[var(--space-2)]">
                    {application.reviews.map((r) => (
                      <div key={r.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]">
                        <div className="flex items-center justify-between gap-2">
                          <ApplicationStatusBadge status={r.decision} size="sm" />
                          <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-disabled)]">
                            {r.score != null ? `Puntaje ${r.score}` : ''} · {formatDate(r.reviewedAt)}
                          </span>
                        </div>
                        {r.comments && (
                          <p className="mt-1.5 text-[length:var(--text-xs)] font-medium leading-5 text-[var(--text-secondary)]">{r.comments}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            </div>
          ) : null}
        </div>
        {action && <div className="shrink-0 border-t border-[var(--border-default)] p-5">{action}</div>}
      </ModalContent>
    </Modal>
  );
}
