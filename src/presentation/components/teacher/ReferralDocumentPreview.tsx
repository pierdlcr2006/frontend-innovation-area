import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ApplicationDocument, ReferralDocumentReview } from '@domain';
import { useReferralDocument } from '@presentation/hooks/teacher/useReferralDocument';
import { Badge } from '@presentation/components/ui/Badge';
import { findingStyles, markReferralDocx } from '@presentation/components/teacher/markReferralDocx';
import { Button } from '@presentation/components/ui/Button';

const verdicts = {
  MAL: { label: 'Está mal', variant: 'danger' },
  NECESITA_MEJORA: { label: 'Necesita mejora', variant: 'warning' },
  LISTO: { label: 'Está listo', variant: 'success' },
} as const satisfies Record<ReferralDocumentReview['verdict'], { label: string; variant: 'danger' | 'warning' | 'success' }>;

// La vista de referidos combina el adjunto autorizado con el diagnóstico orientativo.
export function ReferralDocumentPreview({ referralId, attachment, onBack }: { referralId: string; attachment: ApplicationDocument; onBack: () => void }) {
  const { preview, review, reviewError, reviewing, analyze } = useReferralDocument(referralId, attachment.id, attachment.fileName);
  const verdict = review ? verdicts[review.verdict] : undefined;
  const markedPreview = useMemo(() => preview?.html && review?.findings?.length
    ? markReferralDocx(preview.html, review.findings) : undefined, [preview?.html, review?.findings]);
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button variant="ghost" size="sm" className="min-h-11 normal-case tracking-normal" onClick={onBack} autoFocus>
        <ArrowLeft size={16} aria-hidden="true" /> Volver al detalle
      </Button>
      {/\.(pdf|docx)$/i.test(attachment.fileName) && <Button variant="navy" size="sm" disabled={reviewing}
        className="mentor-raised-action mentor-raised-action--navy min-h-11 normal-case tracking-normal"
        onClick={() => void analyze()}>{reviewing ? 'Analizando…' : 'Analizar con IA'}</Button>}
    </div>
    {reviewError && <p role="alert" className="text-sm text-[var(--color-danger)]">{reviewError}</p>}
    {review && verdict && <section className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-sm" aria-label="Resultado del análisis con IA" role="status">
      <div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">Resultado orientativo</h4><Badge variant={verdict.variant}>{verdict.label}</Badge></div>
      <p className="break-words">{review.summary}</p>
      {review.findings?.length ? (
        <ol className="space-y-3">
          {review.findings.map((finding, index) => {
            const style = findingStyles[finding.severity];
            return <li key={index} className="space-y-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] p-3"
              style={{ backgroundColor: `var(${style.background})` }}>
              <Badge variant={style.variant}>{style.label}</Badge>
              {finding.quote && <blockquote className="break-words text-[var(--text-secondary)]">«{finding.quote}»</blockquote>}
              <p className="break-words font-semibold">{finding.issue}</p>
              <p className="break-words"><strong>Cómo corregirlo</strong> · {finding.correction}</p>
              {markedPreview?.marked.has(index) && <p className="text-xs text-[var(--text-muted)]">Resaltado en el documento</p>}
            </li>;
          })}
        </ol>
      ) : <p>No se identificaron hallazgos que requieran corrección.</p>}
      {review.partial && <p className="text-xs text-[var(--text-muted)]">El análisis cubre los primeros 18 000 caracteres.</p>}
    </section>}
    {!preview && <p role="status" className="text-sm">Cargando documento…</p>}
    {preview?.error && <p role="status" className="text-sm">{preview.error}</p>}
    {preview?.html && <iframe title="Vista previa del adjunto" sandbox="" srcDoc={markedPreview?.html ?? preview.html}
      className="h-[62dvh] w-full rounded-[var(--radius-md)] border border-[var(--border-default)]" />}
    {preview?.url && <iframe title="Vista previa del adjunto" src={preview.url}
      className="h-[62dvh] w-full rounded-[var(--radius-md)] border border-[var(--border-default)]" />}
  </div>;
}
