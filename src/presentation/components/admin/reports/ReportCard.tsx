import { AlertTriangle, BarChart3, FileSpreadsheet, FileText } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Skeleton } from '../../ui/Skeleton';
import type { ReportExportFormat } from '@application/dtos';
import type { ReportSlot } from '../../../hooks/admin/useAdminReports';
import { useState } from 'react';
import { PieChart as PieIcon, BarChartHorizontal, BarChart3 as ColumnsIcon } from 'lucide-react';
import { SegmentedTabs } from '../../ui/SegmentedTabs';
import { ReportChart, type ReportChartKind } from './ReportChart';
import { REPORT_TYPE_COPY } from './reportLabels';

interface ReportCardProps {
  type: string;
  slot?: ReportSlot;
  isLoading: boolean;
  exporting: string | null;
  onExport: (type: string, format: ReportExportFormat) => void;
}

const EXPORTS: { format: ReportExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'PDF', label: 'PDF', icon: FileText },
  { format: 'XLSX', label: 'Excel', icon: FileSpreadsheet },
];

const DEFAULT_KIND: Record<string, ReportChartKind> = { APPLICATIONS: 'donut', PARTICIPATION: 'bars', CALLS: 'columns', AI_AGENT: 'donut' };
const KIND_OPTIONS = [
  { value: 'donut' as ReportChartKind, label: 'Dona', icon: <PieIcon size={15} aria-hidden="true" /> },
  { value: 'columns' as ReportChartKind, label: 'Columnas', icon: <ColumnsIcon size={15} aria-hidden="true" /> },
  { value: 'bars' as ReportChartKind, label: 'Barras', icon: <BarChartHorizontal size={15} aria-hidden="true" /> },
];

export function ReportCard({ type, slot, isLoading, exporting, onExport }: ReportCardProps) {
  const copy = REPORT_TYPE_COPY[type];
  const report = slot?.report;
  const [kind, setKind] = useState<ReportChartKind>(DEFAULT_KIND[type] ?? 'donut');
  return (
    <Card className="flex flex-col border border-[var(--border-default)] p-[var(--space-5)] shadow-[var(--shadow-card)]" data-testid={`report-${type}`}>
      <header className="flex flex-wrap items-start justify-between gap-[var(--space-3)]">
        <div className="min-w-0">
          <h2 className="text-[length:var(--text-base)] font-bold text-[var(--text-primary)]">{copy.title}</h2>
          <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">Total de {copy.metric} {copy.breakdown}</p>
        </div>
        {!isLoading && report && report.buckets.length > 0 && (
          <SegmentedTabs<ReportChartKind> ariaLabel={`Tipo de gráfico de ${copy.title}`} value={kind} onChange={setKind} options={KIND_OPTIONS} />
        )}
        {isLoading ? <Skeleton className="h-9 w-16" /> : (
          <p className="text-[length:var(--text-3xl)] font-black leading-none tabular-nums text-[var(--text-primary)]">{report ? report.total : '—'}</p>
        )}
      </header>

      <div className="mt-[var(--space-5)] flex-1">
        {isLoading ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-4 w-full" />)}</div>
        ) : slot?.error ? (
          <div role="alert" className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-[var(--space-4)] text-[length:var(--text-sm)] text-[var(--color-danger)]">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{slot.error} Los demás reportes siguen disponibles.</span>
          </div>
        ) : report && report.buckets.length > 0 ? (
          <ReportChart buckets={report.buckets} metric={copy.metric} kind={kind} />
        ) : (
          <div className="flex h-full min-h-[6rem] flex-col items-center justify-center gap-[var(--space-2)] text-center">
            <BarChart3 size={22} className="text-[var(--text-muted)]" aria-hidden="true" />
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">Sin {copy.metric} en el rango elegido.</p>
          </div>
        )}
      </div>

      <footer className="mt-[var(--space-5)] flex flex-wrap gap-[var(--space-2)] border-t border-[var(--border-subtle)] pt-[var(--space-4)]">
        {EXPORTS.map(({ format, label, icon: Icon }) => {
          const busy = exporting === `${type}-${format}`;
          return (
            <Button
              key={format}
              variant="ghost"
              size="sm"
              disabled={Boolean(exporting) || !report}
              onClick={() => onExport(type, format)}
              className="min-h-10 gap-1.5 rounded-full border border-[var(--border-default)] px-[var(--space-4)] normal-case disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon size={15} aria-hidden="true" /> {busy ? 'Generando…' : `Exportar ${label}`}
            </Button>
          );
        })}
      </footer>
    </Card>
  );
}
