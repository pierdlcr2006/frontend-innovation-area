import { useCallback, useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import { ApiClientError } from '@shared/errors';
import type { Report, ReportSchedule, ReportType } from '@domain';
import type { CreateReportSchedulePayload, ReportExportFormat, ReportFilterParams } from '@application/dtos';

export const REPORT_TYPES: ReportType[] = ['APPLICATIONS', 'PARTICIPATION', 'CALLS', 'AI_AGENT'];

export type ReportSlot = { report: Report | null; error: string | null };

function message(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError && error.status >= 500) return fallback;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function compact(filters: ReportFilterParams): ReportFilterParams {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) as ReportFilterParams;
}

// Cada reporte se pide por separado: si uno falla en el servidor, el resto sigue visible.
export function useAdminReports(filters: ReportFilterParams) {
  const [slots, setSlots] = useState<Record<string, ReportSlot>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [schedules, setSchedules] = useState<ReportSchedule[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = compact(filters);
    setIsLoading(true);
    Promise.allSettled(REPORT_TYPES.map((type) => container.reports.get.execute(type, params, controller.signal)))
      .then((results) => {
        if (controller.signal.aborted) return;
        const next: Record<string, ReportSlot> = {};
        results.forEach((result, index) => {
          next[REPORT_TYPES[index]] = result.status === 'fulfilled'
            ? { report: result.value, error: null }
            : { report: null, error: message(result.reason, 'El servidor no pudo generar este reporte.') };
        });
        setSlots(next);
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [filters]);

  const loadSchedules = useCallback(async (signal?: AbortSignal) => {
    setSchedulesLoading(true);
    try {
      const list = await container.reports.listSchedules.execute(signal);
      if (!signal?.aborted) setSchedules(list);
    } catch {
      if (!signal?.aborted) setSchedules([]);
    } finally {
      if (!signal?.aborted) setSchedulesLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSchedules(controller.signal);
    return () => controller.abort();
  }, [loadSchedules]);

  const exportReport = useCallback(async (type: string, format: ReportExportFormat) => {
    setExporting(`${type}-${format}`);
    try {
      const file = await container.reports.export.execute(type, format, compact(filters));
      const url = URL.createObjectURL(file.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      link.click();
      URL.revokeObjectURL(url);
      return file.fileName;
    } catch (error) {
      throw new Error(message(error, 'No se pudo exportar el reporte.'));
    } finally {
      setExporting(null);
    }
  }, [filters]);

  const createSchedule = useCallback(async (payload: CreateReportSchedulePayload) => {
    setIsSaving(true);
    try {
      const created = await container.reports.createSchedule.execute(compact(payload) as CreateReportSchedulePayload);
      setSchedules((curr) => [created, ...curr]);
    } catch (error) {
      throw new Error(message(error, 'No se pudo programar el reporte.'));
    } finally {
      setIsSaving(false);
    }
  }, []);

  const deactivateSchedule = useCallback(async (scheduleId: string) => {
    try {
      await container.reports.deactivateSchedule.execute(scheduleId);
      setSchedules((curr) => curr.map((s) => (s.id === scheduleId ? { ...s, active: false } : s)));
    } catch (error) {
      throw new Error(message(error, 'No se pudo desactivar la programación.'));
    }
  }, []);

  return { slots, isLoading, schedules, schedulesLoading, exporting, isSaving, exportReport, createSchedule, deactivateSchedule };
}
