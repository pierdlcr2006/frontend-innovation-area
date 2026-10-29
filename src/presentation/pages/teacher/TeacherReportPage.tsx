import { useState } from 'react';
import { CalendarClock, ClipboardCheck, FileSpreadsheet, FileText, FolderKanban, MessageSquareText } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AdminMetricCard } from '../../components/admin/AdminMetricCard';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { StaggerList } from '../../components/animations/StaggerList';
import { useMentorLoad } from '../../hooks/teacher/useMentorLoad';
import type { ReportExportFormat } from '@application/dtos';

const EXPORTS: { format: ReportExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'PDF', label: 'Descargar PDF', icon: FileText },
  { format: 'XLSX', label: 'Descargar Excel', icon: FileSpreadsheet },
];

export function TeacherReportPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const invalidRange = Boolean(from && to && from > to);
  const { load, isLoading, error, exporting, exportReport } = useMentorLoad({ from: from || undefined, to: to || undefined });
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const alert = feedback ?? (error ? { type: 'error' as const, message: error } : null);

  const download = async (format: ReportExportFormat) => {
    try {
      setFeedback({ type: 'success', message: `Descargaste ${await exportReport(format)}.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo exportar el informe.' });
    }
  };

  const metrics = load
    ? [
        { label: 'Proyectos asignados', value: load.assignedProjects, detail: 'Distintos en el período', icon: <FolderKanban size={24} /> },
        { label: 'Sesiones', value: load.sessions, detail: 'No canceladas', icon: <CalendarClock size={24} /> },
        { label: 'Feedback', value: load.feedback, detail: 'Registrado por ti', icon: <MessageSquareText size={24} /> },
        { label: 'Evaluaciones', value: load.evaluations, detail: 'De entregables y proyectos', icon: <ClipboardCheck size={24} /> },
      ]
    : [];

  return (
    <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Mi informe', active: true }]}>
      <StaggerList className="flex flex-col gap-[var(--space-6)] pb-12" stagger={0.06}>
        {alert && <FeedbackAlert type={alert.type} message={alert.message} onDismiss={() => setFeedback(null)} />}
        <Card className="flex flex-col gap-[var(--space-4)] border border-[var(--border-subtle)] md:flex-row md:items-end">
          <Input label="Desde" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="Hasta" type="date" value={to} onChange={(e) => setTo(e.target.value)} error={invalidRange ? 'La fecha final es anterior a la inicial.' : undefined} />
          <div className="flex flex-wrap gap-[var(--space-2)] md:ml-auto">
            {EXPORTS.map(({ format, label, icon: Icon }) => (
              <Button key={format} variant="outlined" className="min-h-11" disabled={invalidRange || exporting !== null} onClick={() => download(format)}>
                <Icon size={16} /> {exporting === format ? 'Generando…' : label}
              </Button>
            ))}
          </div>
        </Card>
        <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 xl:grid-cols-4">
          {isLoading || invalidRange
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[120px] w-full" />)
            : metrics.map((metric) => <AdminMetricCard key={metric.label} {...metric} />)}
        </div>
        <p className="text-xs text-[var(--text-muted)]">Las fechas son inclusivas y se interpretan en UTC. Sin fechas se consulta todo el historial.</p>
      </StaggerList>
    </PageWrapper>
  );
}
