import { useEffect, useState } from 'react';
import type { ApplicationDetail, EventEditionListItem } from '@domain';
import type { SubmitEditionApplicationInput } from '@application/dtos';
import { container } from '@infrastructure/di/container';

export function useReferralActions(detailId: string | null, choosingEdition: boolean) {
  const [detail, setDetail] = useState<{ id: string; data?: ApplicationDetail; error?: string }>();
  const [editions, setEditions] = useState<{ data?: EventEditionListItem[]; error?: string }>();
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!detailId) return;
    const controller = new AbortController();
    const { signal } = controller;
    void container.applications.getReferral.execute(detailId, signal)
      .then((data) => { if (!signal.aborted) setDetail({ id: detailId, data }); })
      .catch(() => { if (!signal.aborted) setDetail({ id: detailId, error: 'No se pudo cargar el detalle.' }); });
    return () => controller.abort();
  }, [detailId]);

  useEffect(() => {
    if (!choosingEdition) return;
    const controller = new AbortController();
    const { signal } = controller;
    const load = async () => {
      const options: EventEditionListItem[] = [];
      for (let page = 0; !signal.aborted; page += 1) {
        const result = await container.events.searchPublicEditions.execute({ eventType: 'PITCH_COMPETITION', page, size: 25 }, signal);
        options.push(...result.content.filter((edition) => edition.status === 'OPEN'));
        if (result.last || !result.content.length) break;
      }
      return options;
    };
    void load().then((data) => { if (!signal.aborted) setEditions({ data }); })
      .catch(() => { if (!signal.aborted) setEditions({ error: 'No se pudieron consultar las convocatorias.' }); });
    return () => controller.abort();
  }, [choosingEdition]);

  const submit = async (editionId: string, input: SubmitEditionApplicationInput) => {
    setSaving(true);
    setSubmitError(null);
    try {
      return await container.applications.submitTeacherReferral.execute(editionId, input);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No se pudo enviar el referido.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { detail: detail?.id === detailId ? detail : undefined, editions, saving, submitError, clearSubmitError: () => setSubmitError(null), submit };
}
