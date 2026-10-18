import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { CAMPUS_OPTIONS, NO_SELECTION_VALUE } from '../../components/admin/userFormConfig';
import { ReportCard } from '../../components/admin/reports/ReportCard';
import { ReportSchedulePanel } from '../../components/admin/reports/ReportSchedulePanel';
import { REPORT_TYPES, useAdminReports } from '../../hooks/admin/useAdminReports';
import type { ReportExportFormat, ReportFilterParams } from '@application/dtos';

type Feedback = { type: 'success' | 'error'; message: string } | null;

const ALL = NO_SELECTION_VALUE;
const CAMPUS_FILTER_OPTIONS = [{ value: ALL, label: 'Todas las sedes' }, ...CAMPUS_OPTIONS.filter((o) => o.value !== NO_SELECTION_VALUE)];
const dateClass = 'h-[42px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-none hover:shadow-none';
const labelClass = 'mb-1.5 block text-[length:var(--text-xs)] font-semibold text-[var(--text-secondary)]';

// Reportes e indicadores (S-14): KPIs por tipo, filtros, exportación y envíos programados.
export function AdminReportsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [campus, setCampus] = useState<string>(ALL);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const filters = useMemo<ReportFilterParams>(() => ({
    from: from || undefined,
    to: to || undefined,
    campusCode: campus === ALL ? undefined : campus,
  }), [from, to, campus]);
  const reports = useAdminReports(filters);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      setFeedback({ type: 'success', message: success });
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'Ocurrió un error inesperado.' });
    }
  };

  const onExport = (type: string, format: ReportExportFormat) =>
    void run(() => reports.exportReport(type, format), `Reporte exportado en ${format === 'PDF' ? 'PDF' : 'Excel'}.`);

  const hasFilters = Boolean(from || to || campus !== ALL);

  return (
    <PageWrapper breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Reportes', active: true }]} className="pb-20">
      {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />}

      <Card className="mb-[var(--space-6)] border border-[var(--border-default)] p-[var(--space-4)] shadow-[var(--shadow-card)]">
        <div className="grid grid-cols-1 items-end gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,14rem))_auto]">
          <div>
            <label htmlFor="report-from" className={labelClass}>Desde</label>
            <Input id="report-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={dateClass} />
          </div>
          <div>
            <label htmlFor="report-to" className={labelClass}>Hasta</label>
            <Input id="report-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={dateClass} />
          </div>
          <AdminSelectField label="Sede" value={campus} options={CAMPUS_FILTER_OPTIONS} onChange={setCampus} triggerClassName={dateClass} labelClassName="font-semibold" />
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasFilters}
            onClick={() => { setFrom(''); setTo(''); setCampus(ALL); }}
            className="min-h-[42px] gap-1.5 justify-self-start rounded-full border border-[var(--border-default)] px-[var(--space-4)] normal-case disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={15} aria-hidden="true" /> Limpiar filtros
          </Button>
        </div>
        {campus !== ALL && (
          <p className="mt-[var(--space-3)] text-[length:var(--text-xs)] text-[var(--text-muted)]">El filtro de sede no aplica al reporte de convocatorias.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-[var(--space-6)] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
          {REPORT_TYPES.map((type) => (
            <ReportCard key={type} type={type} slot={reports.slots[type]} isLoading={reports.isLoading} exporting={reports.exporting} onExport={onExport} />
          ))}
        </div>
        <aside className="xl:sticky xl:top-[var(--space-4)] xl:self-start">
          <ReportSchedulePanel
            filters={filters}
            schedules={reports.schedules}
            isLoading={reports.schedulesLoading}
            isSaving={reports.isSaving}
            onCreate={(payload) => run(() => reports.createSchedule(payload), 'Envío programado. Llegará a tu correo institucional.')}
            onDeactivate={(id) => run(() => reports.deactivateSchedule(id), 'Programación desactivada.')}
          />
        </aside>
      </div>
    </PageWrapper>
  );
}

export default AdminReportsPage;
