import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { ApplicationStatusBadge, applicationOriginText } from '../admin/AdminStatusBadge';
import { getInnovationLineLabel } from '@shared/utils';
import { ApiClientError } from '@shared/errors';
import type { ApplicationSummary, ApplicationDetail } from '@domain';

interface MyApplicationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ApplicationSummary | null;
  // Carga el detalle completo (integrantes, documentos, revisiones) al abrir.
  getDetail: (applicationId: string, signal?: AbortSignal) => Promise<ApplicationDetail>;
}

const REVIEW_DECISION_LABELS: Record<string, string> = {
  UNDER_REVIEW: 'En revisión',
  PRE_SELECTED: 'Preseleccionada',
  ACCEPTED: 'Aceptada',
  REJECTED: 'Rechazada',
};

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-[var(--space-3)]">
      <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">{label}</p>
      <div className="mt-1 text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

export function MyApplicationDetailModal({ open, onOpenChange, application, getDetail }: MyApplicationDetailModalProps) {
  const [detail, setDetail] = useState<ApplicationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !application) { setDetail(null); return undefined; }
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    getDetail(application.id, controller.signal)
      .then((result) => { if (!controller.signal.aborted) setDetail(result); })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof ApiClientError && err.message ? err.message : 'No se pudo cargar el detalle de la postulación.');
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [open, application, getDetail]);

  const base = detail ?? application;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Detalle de la postulación
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Información de tu postulación, documentos y revisiones.
          </ModalDescription>
        </ModalHeader>

        {base && (
          <div className="max-h-[70vh] overflow-y-auto custom-scrollbar-minimal px-[var(--space-6)] py-[var(--space-5)]">
            {error && <FeedbackAlert type="error" message={error} />}

            <div className="mb-[var(--space-4)] flex flex-wrap items-center gap-[var(--space-2)]">
              <span className="rounded-full bg-[var(--color-brand-100)] px-[var(--space-3)] py-1 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-brand-600)]">
                {applicationOriginText(base.originType)}
              </span>
              <span className="text-[length:var(--text-base)] font-black text-[var(--text-primary)]">{base.title}</span>
              <ApplicationStatusBadge status={base.status} size="sm" />
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
              <Field label="Sede">{base.campusCode || 'Sin sede'}</Field>
              <Field label="Carrera">{base.careerCode || 'Sin carrera'}</Field>
              <Field label="Línea de innovación">
                {base.innovationLineCode ? getInnovationLineLabel(base.innovationLineCode) : 'Ninguna'}
              </Field>
              <Field label="Equipo / Documentos">{base.memberCount} · {base.documentCount}</Field>
              <Field label="Creada">{formatDate(base.createdAt)}</Field>
              <Field label="Enviada">{formatDate(base.submittedAt)}</Field>
            </div>

            {isLoading ? (
              <div className="mt-[var(--space-4)] flex flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : detail ? (
              <>
                <div className="mt-[var(--space-5)]">
                  <p className="mb-2 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                    Documentos ({detail.documents.length})
                  </p>
                  {detail.documents.length === 0 ? (
                    <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">Sin documentos adjuntos.</p>
                  ) : (
                    <ul className="flex flex-col gap-1.5">
                      {detail.documents.map((doc) => (
                        <li key={doc.id}>
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] transition-colors hover:bg-[var(--surface-subtle)]"
                          >
                            <FileText size={16} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">{doc.fileName}</span>
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                                {doc.documentType ?? 'Documento'} · {formatFileSize(doc.fileSize)}
                              </span>
                            </span>
                            <Download size={15} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {detail.reviews.length > 0 && (
                  <div className="mt-[var(--space-5)]">
                    <p className="mb-2 text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">
                      Historial de revisión ({detail.reviews.length})
                    </p>
                    <ul className="flex flex-col gap-1.5">
                      {detail.reviews.map((review) => (
                        <li key={review.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">
                              {REVIEW_DECISION_LABELS[review.decision.toUpperCase()] ?? review.decision}
                            </span>
                            <span className="text-[10px] font-semibold text-[var(--text-muted)]">{formatDate(review.reviewedAt)}</span>
                          </div>
                          {review.comments && (
                            <p className="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">{review.comments}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}
