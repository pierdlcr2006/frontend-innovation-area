import { useState } from 'react';
import { CalendarClock, Power } from 'lucide-react';
import { Modal } from '../../ui/Modal';
import { FormModalShell } from '../../ui/FormModalShell';
import { Button } from '../../ui/Button';
import { CancelButton } from '../../ui/CancelButton';
import { Skeleton } from '../../ui/Skeleton';
import { AdminSelectField } from '../AdminSelectField';
import { AdminStatusBadge } from '../AdminStatusBadge';
import type { ReportSchedule } from '@domain';
import type { CreateReportSchedulePayload, ReportExportFormat, ReportFilterParams } from '@application/dtos';
import { REPORT_TYPE_COPY } from './reportLabels';

type Frequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

const FREQUENCY_OPTIONS = [
  { value: 'DAILY' as Frequency, label: 'Todos los días' },
  { value: 'WEEKLY' as Frequency, label: 'Cada lunes' },
  { value: 'MONTHLY' as Frequency, label: 'El día 1 de cada mes' },
];
const HOUR_OPTIONS = ['07', '08', '09', '12', '18'].map((h) => ({ value: h, label: `${h}:00` }));
const TYPE_OPTIONS = Object.entries(REPORT_TYPE_COPY).map(([value, copy]) => ({ value, label: copy.title }));
const FORMAT_OPTIONS = [{ value: 'PDF' as ReportExportFormat, label: 'PDF' }, { value: 'XLSX' as ReportExportFormat, label: 'Excel (XLSX)' }];

// El backend espera cron de seis campos (segundo minuto hora día mes día-semana).
function toCron(frequency: Frequency, hour: string): string {
  const h = Number(hour);
  if (frequency === 'WEEKLY') return `0 0 ${h} * * MON`;
  if (frequency === 'MONTHLY') return `0 0 ${h} 1 * *`;
  return `0 0 ${h} * * *`;
}

function describeCron(cron: string): string {
  const [, , hour, day, , weekday] = cron.split(' ');
  const time = `${String(hour).padStart(2, '0')}:00`;
  if (weekday === 'MON') return `Cada lunes, ${time}`;
  if (day === '1') return `Día 1 de cada mes, ${time}`;
  if (day === '*' && weekday === '*') return `Todos los días, ${time}`;
  return cron;
}

function formatDate(value?: string | null): string {
  return value ? new Date(value).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

interface ReportSchedulePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ReportFilterParams;
  schedules: ReportSchedule[];
  isLoading: boolean;
  isSaving: boolean;
  onCreate: (payload: CreateReportSchedulePayload) => Promise<void>;
  onDeactivate: (scheduleId: string) => Promise<void>;
}

export function ReportSchedulePanel({ open, onOpenChange, filters, schedules, isLoading, isSaving, onCreate, onDeactivate }: ReportSchedulePanelProps) {
  const [type, setType] = useState('APPLICATIONS');
  const [format, setFormat] = useState<ReportExportFormat>('PDF');
  const [frequency, setFrequency] = useState<Frequency>('WEEKLY');
  const [hour, setHour] = useState('08');
  const fieldClass = 'h-[42px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]';

  const submit = () => onCreate({
    type,
    format,
    cron: toCron(frequency, hour),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Lima',
    ...filters,
    campusCode: REPORT_TYPE_COPY[type].supportsCampus ? filters.campusCode : undefined,
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title="Envío programado"
        description="El reporte se genera con los filtros actuales y llega a tu correo institucional."
        className="max-w-[640px]"
        footer={(
          <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>Cerrar</CancelButton>
            <Button variant="navy" disabled={isSaving} onClick={() => void submit()} className="min-h-11 gap-2 rounded-full px-6 normal-case" data-testid="schedule-submit">
              <CalendarClock size={16} aria-hidden="true" /> {isSaving ? 'Programando…' : 'Programar envío'}
            </Button>
          </div>
        )}
      >
        <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2" data-testid="report-schedules">
          <AdminSelectField label="Reporte" value={type} options={TYPE_OPTIONS} onChange={setType} triggerClassName={fieldClass} labelClassName="font-semibold" />
          <AdminSelectField label="Formato" value={format} options={FORMAT_OPTIONS} onChange={setFormat} triggerClassName={fieldClass} labelClassName="font-semibold" />
          <AdminSelectField label="Frecuencia" value={frequency} options={FREQUENCY_OPTIONS} onChange={setFrequency} triggerClassName={fieldClass} labelClassName="font-semibold" />
          <AdminSelectField label="Hora" value={hour} options={HOUR_OPTIONS} onChange={setHour} triggerClassName={fieldClass} labelClassName="font-semibold" />
        </div>

        <h3 className="mt-[var(--space-6)] text-[length:var(--text-sm)] font-bold text-[var(--text-primary)]">Programaciones</h3>
        <ul className="mt-[var(--space-2)] flex flex-col divide-y divide-[var(--border-subtle)]">
          {isLoading ? (
            <li className="py-[var(--space-3)]"><Skeleton className="h-12 w-full" /></li>
          ) : schedules.length === 0 ? (
            <li className="py-[var(--space-3)] text-[length:var(--text-xs)] text-[var(--text-muted)]">Aún no hay envíos programados.</li>
          ) : schedules.map((schedule) => (
            <li key={schedule.id} className="flex items-start justify-between gap-[var(--space-3)] py-[var(--space-3)]">
              <div className="min-w-0">
                <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)]">
                  {REPORT_TYPE_COPY[schedule.type]?.title ?? schedule.type} · {schedule.format}
                </p>
                <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">{describeCron(schedule.cron)}</p>
                <p className="text-[length:var(--text-xs)] tabular-nums text-[var(--text-muted)]">Próximo: {formatDate(schedule.nextRunAt)}</p>
                {schedule.lastError && <p className="mt-1 text-[length:var(--text-xs)] text-[var(--color-danger)]">Último intento falló: {schedule.lastError}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-[var(--space-2)]">
                <AdminStatusBadge status={schedule.active ? 'ACTIVE' : 'INACTIVE'} />
                {schedule.active && (
                  <Button variant="ghost" size="sm" onClick={() => void onDeactivate(schedule.id)} className="min-h-9 gap-1 rounded-full px-[var(--space-3)] normal-case text-[var(--text-secondary)]" aria-label="Desactivar programación">
                    <Power size={14} aria-hidden="true" /> Desactivar
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </FormModalShell>
    </Modal>
  );
}
