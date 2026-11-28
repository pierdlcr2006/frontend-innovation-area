import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Eye, FileText, Sparkles } from 'lucide-react';
import type { DeliverableAiReview, ProjectDeliverable } from '@domain';
import { container } from '@infrastructure/di/container';
import { Button } from '@presentation/components/ui/Button';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle, ModalTrigger } from '@presentation/components/ui/Modal';
import { Skeleton } from '@presentation/components/ui/Skeleton';
import { renderDocxPreview } from '@presentation/components/teacher/renderDocxPreview';
import { formatDateTime } from '@presentation/components/teacher/teacherFormat';

type Source = { projectId: string; deliverableId: string; documentId: string };

const actionClass = 'min-h-11 px-4 text-xs normal-case tracking-normal';
const raisedAction = 'mentor-raised-action mentor-raised-action--navy';

function loadFile({ projectId, deliverableId, documentId }: Source, signal?: AbortSignal) {
  return container.deliverables.downloadDocument.execute(projectId, deliverableId, documentId, signal);
}

function DocumentPreview({ source }: { source: Source }) {
  const [result, setResult] = useState<{ text: string; error?: boolean }>();
  const { projectId, deliverableId, documentId } = source;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => renderDocxPreview(
      await loadFile({ projectId, deliverableId, documentId }, controller.signal),
    );
    load().then((text) => { if (!controller.signal.aborted) setResult({ text }); })
      .catch(() => {
        if (controller.signal.aborted) return;
        setResult({ error: true, text: 'No se pudo mostrar la vista previa. Puedes descargar el archivo para abrirlo en Word.' });
      });
    return () => controller.abort();
  }, [projectId, deliverableId, documentId]);

  if (!result) return <Skeleton aria-label="Cargando documento" className="mt-4 h-48 w-full" />;
  if (result.error) return <FeedbackAlert type="error" message={result.text} />;

  return <iframe title="Vista previa del DOCX" sandbox="" srcDoc={result.text}
    className="mt-4 h-[65dvh] min-h-0 w-full rounded-[var(--radius-md)] border border-[var(--border-default)]" />;
}

function ReviewSummary({ review }: { review: DeliverableAiReview }) {
  return (
    <div className="mt-4 min-h-0 space-y-5 overflow-y-auto pr-1 text-sm leading-relaxed">
      <section className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] border-l-4 border-l-[var(--color-accent-600)] bg-[var(--surface-subtle)] p-4">
        <h3 className="font-semibold text-[var(--text-primary)]">Resumen para el docente</h3>
        <p className="break-words text-[var(--text-secondary)]">{review.summary}</p>
        {review.partial && <p className="text-xs text-[var(--text-muted)]">El análisis abarca los primeros 18 000 caracteres.</p>}
      </section>
      <section aria-labelledby="deliverable-review-criteria">
        <h3 id="deliverable-review-criteria" className="font-semibold">Detalle por criterio</h3>
        <ul className="mt-2 space-y-3">
          {review.criteria.map((criterion) => (
            <li key={criterion.id} className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 sm:p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="min-w-0 break-words text-base font-semibold">{criterion.name}</h4>
                <span className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 font-semibold text-[var(--text-secondary)]"
                  aria-label={`Peso en la rúbrica: ${criterion.weightPercent}%`}>{criterion.weightPercent}%</span>
              </div>
              <dl className="grid gap-2 break-words text-[var(--text-secondary)] sm:grid-cols-2 sm:gap-4">
                <div className="p-3">
                  <dt className="mb-1 font-semibold text-[var(--text-primary)]">Evidencia en el documento</dt>
                  <dd>{criterion.evidence}</dd>
                </div>
                <div className="rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] p-3">
                  <dt className="mb-1 font-semibold text-[var(--text-primary)]">Siguiente paso</dt>
                  <dd>{criterion.nextStep}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function DeliverableDocumentPanel({ deliverable }: { deliverable: ProjectDeliverable }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewAlert, setReviewAlert] = useState<string>();
  const [review, setReview] = useState<{ result?: DeliverableAiReview }>();
  const fileName = deliverable.fileName?.replace(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}-/i, '') ?? 'Sin archivo';
  const source = deliverable.documentId && deliverable.fileName
    ? { projectId: deliverable.projectId, deliverableId: deliverable.id, documentId: deliverable.documentId }
    : null;
  const isDocx = /\.docx$/i.test(fileName);
  const canReview = deliverable.status === 'SUBMITTED' && /\.(docx|pdf)$/i.test(fileName);

  const startReview = async () => {
    if (!source || review) return;
    setReviewAlert(undefined);
    setReview({});
    try {
      const result = await container.deliverables.reviewDocument.execute(source.projectId, source.deliverableId, source.documentId);
      setReview({ result });
    } catch (error) {
      setReviewOpen(false);
      setReviewAlert(error instanceof Error ? error.message : 'No se pudo revisar el documento con IA.');
      setReview(undefined);
    }
  };

  const download = async () => {
    if (!source || downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const url = URL.createObjectURL(await loadFile(source));
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section aria-label="Archivo entregado"
      className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-4 text-sm">
      <dl className="grid grid-cols-2 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 flex min-w-0 items-start gap-3 lg:col-span-1">
          <FileText size={24} className="shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="font-semibold">Archivo entregado</dt>
            <dd className="mt-1 break-words text-[var(--text-secondary)]">{fileName}{source && ` · Revisión ${deliverable.revision}`}</dd>
          </div>
        </div>
        <div><dt className="font-semibold">Tipo</dt><dd className="mt-1 text-[var(--text-secondary)]">Entregable del hito</dd></div>
        <div>
          <dt className="font-semibold">Recibido</dt>
          <dd className="mt-1 text-[var(--text-secondary)]">{deliverable.submittedAt
            ? <time dateTime={deliverable.submittedAt}>{formatDateTime(deliverable.submittedAt)}</time>
            : 'Sin entrega'}</dd>
        </div>
      </dl>
      {source && (
        <div className="flex flex-wrap gap-2">
          {isDocx && (
            <Modal>
              <ModalTrigger asChild>
                <Button size="sm" variant="ghost" className={`${actionClass} mentor-raised-action mentor-document-action--preview`}><Eye size={16} aria-hidden="true" />Ver documento</Button>
              </ModalTrigger>
              <ModalContent className="w-[calc(100%-2rem)] rounded-[var(--radius-lg)]">
                <ModalHeader className="shrink-0 pr-12 text-left">
                  <ModalTitle>Vista previa del documento</ModalTitle>
                  <ModalDescription>{fileName}</ModalDescription>
                </ModalHeader>
                <DocumentPreview source={source} />
              </ModalContent>
            </Modal>
          )}
          <Button size="sm" variant="ghost" className={`${actionClass} mentor-raised-action mentor-document-action--download`} disabled={downloading} onClick={() => void download()}>
            <Download size={16} aria-hidden="true" />{downloading ? 'Descargando…' : 'Descargar'}
          </Button>
          {canReview && (
            <Modal open={reviewOpen} onOpenChange={(open) => {
              setReviewOpen(open);
              if (open) void startReview();
            }}>
              <ModalTrigger asChild>
                <Button size="sm" variant="navy" className={`${actionClass} ${raisedAction}`}><Sparkles size={16} aria-hidden="true" />Revisar con IA</Button>
              </ModalTrigger>
              <ModalContent className="w-[calc(100%-2rem)] rounded-[var(--radius-lg)]">
                <ModalHeader className="shrink-0 pr-12 text-left">
                  <ModalTitle>Revisión con IA</ModalTitle>
                  <ModalDescription>Sugerencias basadas en el texto del documento y la rúbrica. La evaluación la registra el docente.</ModalDescription>
                </ModalHeader>
                {review?.result ? (
                  <ReviewSummary review={review.result} />
                ) : (
                  <div className="mt-4 space-y-3" role="status">
                    <p className="text-sm text-[var(--text-secondary)]">Analizando el documento…</p>
                    <Skeleton className="h-32 w-full" />
                  </div>
                )}
              </ModalContent>
            </Modal>
          )}
        </div>
      )}
      {reviewAlert && createPortal(
        <FeedbackAlert type="error" message={reviewAlert} onDismiss={() => setReviewAlert(undefined)} />,
        document.body,
      )}
      {downloadError && <FeedbackAlert type="error" message="No se pudo descargar el archivo." onDismiss={() => setDownloadError(false)} />}
    </section>
  );
}
