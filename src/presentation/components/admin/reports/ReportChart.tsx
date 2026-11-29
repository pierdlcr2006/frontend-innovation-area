import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ReportBucket } from '@domain';
import { bucketLabel } from './reportLabels';

export type ReportChartKind = 'donut' | 'columns' | 'bars' | 'radial';

const PALETTE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'];

interface ReportChartProps {
  buckets: ReportBucket[];
  metric: string;
  kind: ReportChartKind;
}

type Datum = { name: string; value: number; share: number; color: string };

function useReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ChartTooltip({ active, payload, metric }: { active?: boolean; payload?: Array<{ payload: Datum }>; metric: string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-3)] py-[var(--space-2)] shadow-[var(--shadow-elevated)]">
      <p className="text-[length:var(--text-xs)] font-semibold text-[var(--text-secondary)]">{d.name}</p>
      <p className="text-[length:var(--text-sm)] tabular-nums text-[var(--text-primary)]">
        <strong className="font-black">{d.value}</strong> {metric} · {d.share}%
      </p>
    </div>
  );
}

function Legend({ data }: { data: Datum[] }) {
  return (
    <ul className="flex w-full min-w-0 max-w-sm flex-col gap-[var(--space-3)]">
      {data.map((d) => (
        <li key={d.name} className="flex items-center gap-[var(--space-3)] text-[length:var(--text-sm)]">
          <span className="h-3 w-3 shrink-0 rounded-[var(--radius-xs)]" style={{ background: d.color }} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-medium text-[var(--text-secondary)]" title={d.name}>{d.name}</span>
          <span className="tabular-nums text-[var(--text-primary)]"><strong className="font-bold">{d.value}</strong></span>
          <span className="w-10 text-right text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]">{d.share}%</span>
        </li>
      ))}
    </ul>
  );
}

export function ReportChart({ buckets, metric, kind }: ReportChartProps) {
  const reduced = useReducedMotion();
  const data = useMemo<Datum[]>(() => {
    const total = buckets.reduce((sum, b) => sum + b.count, 0);
    return buckets.map((b, i) => ({
      name: bucketLabel(b.label),
      value: b.count,
      share: total ? Math.round((b.count / total) * 100) : 0,
      color: PALETTE[i % PALETTE.length],
    }));
  }, [buckets]);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const tooltip = <Tooltip cursor={{ fill: 'var(--surface-subtle)' }} content={<ChartTooltip metric={metric} />} />;
  const tick = { fill: 'var(--text-secondary)', fontSize: 12 };

  if (kind === 'donut') {
    return (
      <div className="flex flex-col items-center gap-[var(--space-6)] sm:flex-row" data-testid="chart-donut">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={data.length > 1 ? 3 : 0} stroke="none" isAnimationActive={!reduced}>
                {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              {tooltip}
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[length:var(--text-2xl)] font-black leading-none tabular-nums text-[var(--text-primary)]">{total}</span>
            <span className="mt-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">{metric}</span>
          </div>
        </div>
        <Legend data={data} />
      </div>
    );
  }

  if (kind === 'radial') {
    return (
      <div className="flex flex-col items-center gap-[var(--space-6)] sm:flex-row" data-testid="chart-radial">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart data={data} innerRadius="25%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={14}>
              <PolarAngleAxis type="number" domain={[0, Math.max(1, ...data.map((d) => d.value))]} tick={false} />
              <RadialBar dataKey="value" cornerRadius={7} background={{ fill: 'var(--surface-subtle)' }} isAnimationActive={!reduced}>
                {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              </RadialBar>
              {tooltip}
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <Legend data={data} />
      </div>
    );
  }

  if (kind === 'columns') {
    return (
      <div className="h-52 w-full" data-testid="chart-columns">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="name" tick={tick} tickLine={false} axisLine={false} interval={0} />
            <YAxis allowDecimals={false} domain={[0, (max: number) => Math.max(2, max)]} tick={tick} tickLine={false} axisLine={false} />
            {tooltip}
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={!reduced}>
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              <LabelList dataKey="value" position="top" fill="var(--text-primary)" fontSize={12} fontWeight={700} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height: Math.max(120, data.length * 44 + 28) }} data-testid="chart-bars">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
          <XAxis type="number" allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" width={110} tick={tick} tickLine={false} axisLine={false} />
          {tooltip}
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22} isAnimationActive={!reduced}>
            {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            <LabelList dataKey="value" position="right" fill="var(--text-primary)" fontSize={12} fontWeight={700} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
