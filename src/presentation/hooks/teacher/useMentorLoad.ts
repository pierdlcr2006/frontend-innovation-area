import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { MentorLoad } from '@domain';
import type { ReportExportFormat } from '@application/dtos';

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiClientError && error.message ? error.message : fallback;
}

// Informe propio del docente: métricas del período y descarga PDF/XLSX.
export function useMentorLoad(range: { from?: string; to?: string }, enabled = true) {
  const { from, to } = range;
  const [state, setState] = useState<{ key: string; load: MentorLoad | null; error: string | null } | null>(null);
  const [exporting, setExporting] = useState<ReportExportFormat | null>(null);
  const key = `${from ?? ''}|${to ?? ''}`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    container.reports.mentorLoad.execute({ from, to }, controller.signal)
      .then((load) => { if (!controller.signal.aborted) setState({ key, load, error: null }); })
      .catch((err) => { if (!controller.signal.aborted) setState({ key, load: null, error: errorText(err, 'No se pudo cargar tu informe.') }); });
    return () => controller.abort();
  }, [enabled, from, to, key]);

  const exportReport = useCallback(async (format: ReportExportFormat): Promise<string> => {
    setExporting(format);
    try {
      const params = { ...(from ? { from } : {}), ...(to ? { to } : {}) };
      const file = await container.reports.export.execute('MENTOR_LOAD', format, params);
      const url = URL.createObjectURL(file.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      link.click();
      URL.revokeObjectURL(url);
      return file.fileName;
    } catch (err) {
      throw new Error(errorText(err, 'No se pudo exportar el informe.'));
    } finally {
      setExporting(null);
    }
  }, [from, to]);

  const current = state && state.key === key ? state : null;
  return { load: current?.load ?? null, isLoading: current === null, error: current?.error ?? null, exporting, exportReport };
}
