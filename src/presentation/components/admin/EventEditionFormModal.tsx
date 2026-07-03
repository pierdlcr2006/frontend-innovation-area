import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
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
import type { EventEditionListItem, InnovationEvent } from '@domain';
import type { CreateEventEditionPayload, UpdateEventEditionPayload } from '@application/dtos';

interface EventEditionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: InnovationEvent[];
  /** Presente en modo edición. Solo se puede editar mientras la edición está en DRAFT. */
  initialData?: EventEditionListItem | null;
  isSaving: boolean;
  onSubmit: (eventId: string, payload: CreateEventEditionPayload | UpdateEventEditionPayload, editionId?: string) => Promise<unknown>;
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
  initialData = null,
  isSaving,
  onSubmit,
}: EventEditionFormModalProps) {
  const isEdit = Boolean(initialData);
  const [eventId, setEventId] = useState('');
  const [values, setValues] = useState(emptyValues);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    if (initialData) {
      setEventId(initialData.event.id);
      setValues({
        name: initialData.name,
        year: String(initialData.year),
        period: initialData.period,
        startDate: initialData.startDate.slice(0, 10),
        endDate: initialData.endDate.slice(0, 10),
        status: initialData.status,
      });
    } else {
      setValues(emptyValues);
      setEventId(events[0]?.id ?? '');
    }
  }, [open, events, initialData]);

  const eventOptions = events.map((event) => ({ value: event.id, label: `${event.name} (${event.type})` }));
  const selectedEvent = events.find((event) => event.id === eventId) ?? initialData?.event ?? null;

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

    if (!eventId || !values.name.trim() || !values.period.trim()) return;
    if (!isEdit && !values.status.trim()) return;
    if (endBeforeStart) return;
    if (!Number.isNaN(startYear) && startYear !== yearNum) return;
    if (!Number.isNaN(endYear) && endYear !== yearNum) return;

    const payload: CreateEventEditionPayload | UpdateEventEditionPayload = isEdit
      ? {
          name: values.name.trim(),
          year: Number(values.year) || CURRENT_YEAR,
          period: values.period,
          startDate: values.startDate,
          endDate: values.endDate,
        }
      : {
          name: values.name.trim(),
          year: Number(values.year) || CURRENT_YEAR,
          period: values.period,
          startDate: values.startDate,
          endDate: values.endDate,
          status: values.status,
        };

    const result = await onSubmit(eventId, payload, initialData?.id);
    if (result !== null) {
      onOpenChange(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[640px] p-0">
        <ModalHeader className="border-b border-[var(--border-subtle)] px-[var(--space-6)] pb-[var(--space-4)] pt-[var(--space-6)] pr-[var(--space-12)]">
          <ModalTitle className="text-[length:var(--text-2xl)] font-black text-[var(--text-primary)]">
            {isEdit ? 'Editar edición de evento' : 'Crear edición de evento'}
          </ModalTitle>
          <ModalDescription className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
            {isEdit
              ? 'Solo se puede editar mientras la edición está en Borrador. Para cambiar el estado, usa "Editar estado".'
              : 'Selecciona el evento y registra la edición (año, periodo, fechas y estado).'}
          </ModalDescription>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="grid grid-cols-1 gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-5)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              {isEdit ? (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)] px-[var(--space-4)] py-[var(--space-3)]">
                  <p className="text-xs font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-muted)]">Evento</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedEvent ? `${selectedEvent.name} (${selectedEvent.type})` : '—'}
                  </p>
                </div>
              ) : (
                <>
                  <AdminSelectField
                    label="Evento"
                    value={eventId}
                    options={eventOptions}
                    onChange={(value) => setEventId(value)}
                    triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                    labelClassName="font-semibold"
                  />
                  {errors.event && <p className="mt-1 text-[length:var(--text-xs)] font-bold text-[var(--color-danger)]">{errors.event}</p>}
                </>
              )}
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

            {!isEdit && (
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
            )}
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
              {isEdit ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              {isSaving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear edición'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
