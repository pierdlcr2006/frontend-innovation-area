import type { ReportBucket } from '@domain';
import { bucketLabel } from './reportLabels';

interface ReportBarChartProps {
  buckets: ReportBucket[];
  metric: string;
}

// Barras horizontales: categorías con etiquetas largas se leen mejor que en columnas.
export function ReportBarChart({ buckets, metric }: ReportBarChartProps) {
  const total = buckets.reduce((sum, b) => sum + b.count, 0);
  return (
    <ul className="flex flex-col gap-[var(--space-3)]" aria-label={`Distribución de ${metric}`}>
      {buckets.map((bucket) => {
        const share = total ? Math.round((bucket.count / total) * 100) : 0;
        return (
          <li key={bucket.label ?? 'none'} className="grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-[var(--space-3)]">
            <span className="truncate text-[length:var(--text-sm)] font-medium text-[var(--text-secondary)]" title={bucketLabel(bucket.label)}>
              {bucketLabel(bucket.label)}
            </span>
            <span className="h-3 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]" aria-hidden="true">
              <span
                className="block h-full rounded-[var(--radius-sm)] bg-[var(--color-brand-500)] transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${total ? (bucket.count / total) * 100 : 0}%` }}
              />
            </span>
            <span className="min-w-[4.5rem] text-right text-[length:var(--text-sm)] tabular-nums text-[var(--text-primary)]">
              <strong className="font-bold">{bucket.count}</strong>
              <span className="ml-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">{share}%</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
