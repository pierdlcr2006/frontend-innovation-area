import { useEffect, useRef, useState } from 'react';
import type { ReferralDocumentReview } from '@domain';
import { container } from '@infrastructure/di/container';
import { renderDocxPreview } from '@presentation/components/teacher/renderDocxPreview';

export function useReferralDocument(referralId: string, documentId: string, name: string) {
  const [preview, setPreview] = useState<{ html?: string; url?: string; error?: string }>();
  const [review, setReview] = useState<ReferralDocumentReview>();
  const [reviewError, setReviewError] = useState<string>();
  const reviewRequest = useRef<AbortController | null>(null);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let url: string | undefined;
    const load = async () => {
      const file = await container.applications.downloadReferralDocument.execute(referralId, documentId, signal);
      if (/\.docx$/i.test(name)) return { html: await renderDocxPreview(file) };
      if (await file.slice(0, 5).text() === '%PDF-' && !signal.aborted) {
        url = URL.createObjectURL(file.slice(0, file.size, 'application/pdf'));
        return { url };
      }
      return { error: 'Este formato no se puede previsualizar.' };
    };
    void load().then((result) => { if (!signal.aborted) setPreview(result); })
      .catch(() => { if (!signal.aborted) setPreview({ error: 'No se pudo abrir la vista previa del adjunto.' }); });
    return () => {
      controller.abort();
      reviewRequest.current?.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [documentId, name, referralId]);

  const analyze = async () => {
    if (reviewRequest.current) return;
    const controller = new AbortController();
    reviewRequest.current = controller;
    setReviewing(true);
    setReviewError(undefined);
    setReview(undefined);
    try {
      const result = await container.applications.reviewReferralDocument.execute(referralId, documentId, controller.signal);
      if (!controller.signal.aborted) setReview(result);
    } catch (error) {
      if (!controller.signal.aborted) setReviewError(error instanceof Error ? error.message : 'No se pudo analizar el adjunto.');
    } finally {
      reviewRequest.current = null;
      if (!controller.signal.aborted) setReviewing(false);
    }
  };

  return { preview, review, reviewError, reviewing, analyze };
}
