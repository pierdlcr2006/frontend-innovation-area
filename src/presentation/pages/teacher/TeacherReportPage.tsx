import { useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { MentorReportCharts } from '@presentation/components/teacher/MentorReportCharts';
import { useMentorLoad } from '@presentation/hooks/teacher/useMentorLoad';
import { useMentorReportCharts } from '@presentation/hooks/teacher/useMentorReportCharts';
import type { ReportExportFormat } from '@application/dtos';

const EXPORTS: { format: ReportExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'PDF', label: 'Descargar PDF', icon: FileText },
  { format: 'XLSX', label: 'Descargar Excel', icon: FileSpreadsheet },
];

export function TeacherReportPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const invalidRange = Boolean(from && to && from > to);
  const { load, isLoading, error, exporting, exportReport } = useMentorLoad({ from: from || undefined, to: to || undefined }, !invalidRange);
  const charts = useMentorReportCharts(from, to, !invalidRange);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const alert = feedback ?? (error ? { type: 'error' as const, message: error } : null);

  const download = async (format: ReportExportFormat) => {
    try {
      setFeedback({ type: 'success', message: `Descargaste ${await exportReport(format)}.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo exportar el informe.' });
    }
  };

  return (
    <PageWrapper animateEntrance={false} className="mentor-report max-w-none bg-[var(--surface-base)]"
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mi informe', active: true }]}>
      <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Mi informe</h1>
      {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] [&_input]:shadow-none [&_input:hover]:shadow-none [&_input:focus]:shadow-none [&_input]:rounded-[var(--radius-md)] [&_input]:border [&_input]:border-solid [&_input]:border-[var(--border-default)] [&_input:focus]:border-[var(--color-brand-500)]">
        <Input label="Desde" aria-label="Desde" type="date" max={to || undefined} value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input label="Hasta" aria-label="Hasta" type="date" min={from || undefined} value={to} onChange={(e) => setTo(e.target.value)} error={invalidRange ? 'La fecha final es anterior a la inicial.' : undefined} />
        <div className="grid grid-cols-2 gap-3 pt-1 sm:col-span-2 lg:col-span-1 lg:pt-6">
          {EXPORTS.map(({ format, label, icon: Icon }) => (
            <Button key={format} variant="navy"
              className={`mentor-raised-action min-h-11 min-w-0 px-2 text-xs normal-case tracking-normal sm:px-4 ${format === 'PDF' ? 'mentor-raised-action--navy' : 'mentor-report-excel'}`}
              disabled={invalidRange || exporting !== null} onClick={() => void download(format)}>
              <Icon size={16} className="shrink-0" aria-hidden="true" /> {exporting === format ? 'Generando…' : label}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Las fechas del informe son inclusivas y se interpretan en UTC. Sin fechas se consulta todo el historial.
      </p>
      <MentorReportCharts {...charts} valid={!invalidRange} />
      {!invalidRange && isLoading && <p role="status" className="text-sm">Cargando totales…</p>}
      {!invalidRange && load && <dl aria-label="Totales del período" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {[
          ['Proyectos asignados', load.assignedProjects], ['Sesiones', load.sessions],
          ['Feedback', load.feedback], ['Evaluaciones', load.evaluations],
        ].map(([label, value]) => (
          <div key={label} className="flex items-baseline gap-2"><dt>{label}</dt><dd className="font-bold tabular-nums">{value}</dd></div>
        ))}
      </dl>}
    </PageWrapper>
  );
}
