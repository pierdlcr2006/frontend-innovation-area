import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
} from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { AdminSelectField } from './AdminSelectField';
import type { InnovationEvent } from '@domain';
import type { CreateEventEditionPayload } from '@application/dtos';

interface EventEditionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: InnovationEvent[];
  isSaving: boolean;
  onSubmit: (eventId: string, payload: CreateEventEditionPayload) => Promise<unknown>;
}

const CURRENT_YEAR = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);

const PERIOD_OPTIONS = [
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierta' },
  { value: 'CLOSED', label: 'Cerrada' },
  { value: 'ARCHIVED', label: 'Archivada' },
];

const emptyValues = {
  name: '',
  year: String(CURRENT_YEAR),
  period: 'MID_YEAR',
  startDate: TODAY,
  endDate: TODAY,
  status: 'DRAFT',
};

export function EventEditionFormModal({
  open,
  onOpenChange,
  events,
  isSaving,
  onSubmit,
}: EventEditionFormModalProps) {
  const [eventId, setEventId] = useState('');
  const [values, setValues] = useState(emptyValues);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setValues(emptyValues);
      setEventId(events[0]?.id ?? '');
    }
  }, [open, events]);

  const eventOptions = events.map((event) => ({ value: event.id, label: `${event.name} (${event.type})` }));

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const yearNum = Number(values.year);
  const startYear = values.startDate ? new Date(values.startDate).getFullYear() : NaN;
  const endYear = values.endDate ? new Date(values.endDate).getFullYear() : NaN;
  const endBeforeStart = new Date(values.endDate).getTime() < new Date(values.startDate).getTime();

  const errors = {
    event: submitted && !eventId ? 'Selecciona un evento.' : '',
    name: submitted && !values.name.trim() ? 'Ingresa un nombre.' : '',
    startDate:
      submitted && !Number.isNaN(startYear) && startYear !== yearNum
        ? `La fecha de inicio debe ser del año ${values.year}.`
        : '',
    endDate:
      submitted && endBeforeStart
        ? 'La fecha de fin no puede ser anterior a la de inicio.'
        : submitted && !Number.isNaN(endYear) && endYear !== yearNum
          ? `La fecha de fin debe ser del año ${values.year}.`
          : '',
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);

    if (!eventId || !values.name.trim() || !values.period.trim() || !values.status.trim()) return;
    if (endBeforeStart) return;
    if (!Number.isNaN(startYear) && startYear !== yearNum) return;
    if (!Number.isNaN(endYear) && endYear !== yearNum) return;

    const payload: CreateEventEditionPayload = {
      name: values.name.trim(),
      year: Number(values.year) || CURRENT_YEAR,
      period: values.period,
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
    };

    const result = await onSubmit(eventId, payload);
    if (result !== null) {
      onOpenChange(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            Crear edición de evento
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            Selecciona el evento y registra la edición (año, periodo, fechas y estado).
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AdminSelectField
                label="Evento"
                value={eventId}
                options={eventOptions}
                onChange={(value) => setEventId(value)}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                labelClassName="font-semibold"
              />
              {errors.event && <p className="mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.event}</p>}
            </div>

            <div className="sm:col-span-2">
              <Input
                label="Nombre"
                value={values.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Ej: Hackathon 2026 - Primera edición"
                error={errors.name}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <Input
              label="Año"
              type="number"
              value={values.year}
              onChange={(e) => setField('year', e.target.value)}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />

            <AdminSelectField
              label="Periodo"
              value={values.period}
              options={PERIOD_OPTIONS}
              onChange={(value) => setField('period', value)}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              labelClassName="font-semibold"
            />

            <Input
              label="Fecha de inicio"
              type="date"
              value={values.startDate}
              onChange={(e) => setField('startDate', e.target.value)}
              min={`${values.year}-01-01`}
              max={`${values.year}-12-31`}
              error={errors.startDate}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />

            <Input
              label="Fecha de fin"
              type="date"
              value={values.endDate}
              onChange={(e) => setField('endDate', e.target.value)}
              min={`${values.year}-01-01`}
              max={`${values.year}-12-31`}
              error={errors.endDate}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
            />

            <div className="sm:col-span-2">
              <AdminSelectField
                label="Estado"
                value={values.status}
                options={STATUS_OPTIONS}
                onChange={(value) => setField('status', value)}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                labelClassName="font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-[var(--space-3)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-6)] py-[var(--space-4)] sm:flex-row sm:items-center sm:justify-end">
            <CancelButton type="button" onClick={() => onOpenChange(false)}>
              Cancelar
            </CancelButton>
            <Button
              type="submit"
              variant="navy"
              disabled={isSaving}
              className="min-h-11 gap-2 rounded-full px-6 normal-case"
            >
              <Plus size={16} aria-hidden="true" />
              {isSaving ? 'Creando...' : 'Crear edición'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
