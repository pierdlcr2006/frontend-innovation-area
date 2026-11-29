import { EventCoverField } from '@presentation/components/events/EventCoverField';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CancelButton } from '../../components/ui/CancelButton';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import type { CreateEventEditionPayload } from '@application/dtos';

const CURRENT_YEAR = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);

const PERIOD_OPTIONS = [
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador', disabled: false },
  { value: 'OPEN', label: 'Abierta', disabled: true },
  { value: 'CLOSED', label: 'Cerrada', disabled: true },
  { value: 'ARCHIVED', label: 'Archivada', disabled: true },
];

const emptyValues = {
  name: '',
  year: String(CURRENT_YEAR),
  period: 'MID_YEAR',
  startDate: TODAY,
  endDate: TODAY,
  status: 'DRAFT',
};

export function AdminEventEditionFormPage() {
  const [cover, setCover] = useState<File>();
  const navigate = useNavigate();
  const editions = useEventEditions();

  const [eventId, setEventId] = useState('');
  const [values, setValues] = useState(emptyValues);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [eventIdInitialized, setEventIdInitialized] = useState(false);

  useEffect(() => {
    if (eventIdInitialized || editions.isLoading) return;
    setEventId(editions.events[0]?.id ?? '');
    setEventIdInitialized(true);
  }, [eventIdInitialized, editions.isLoading, editions.events]);

  const eventOptions = editions.events.map((event) => ({ value: event.id, label: `${event.name} (${event.type})` }));

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const yearNum = Number(values.year);
  const startYear = values.startDate ? new Date(values.startDate).getUTCFullYear() : NaN;
  const endYear = values.endDate ? new Date(values.endDate).getUTCFullYear() : NaN;
  const endBeforeStart = new Date(values.endDate).getTime() < new Date(values.startDate).getTime();

  const isMidYear = values.period === 'MID_YEAR';
  const minPeriodDate = isMidYear ? `${yearNum}-01-01` : `${yearNum}-07-01`;
  const maxPeriodDate = isMidYear ? `${yearNum}-06-30` : `${yearNum}-12-31`;

  const isStartDateOut = values.startDate && (values.startDate < minPeriodDate || values.startDate > maxPeriodDate);
  const isEndDateOut = values.endDate && (values.endDate < minPeriodDate || values.endDate > maxPeriodDate);

  const errors = {
    event: submitted && !eventId ? 'Selecciona un evento.' : '',
    name: submitted && !values.name.trim() ? 'Ingresa un nombre.' : '',
    startDate:
      submitted && !Number.isNaN(startYear) && startYear !== yearNum
        ? `La fecha de inicio debe ser del año ${values.year}.`
        : submitted && isStartDateOut
          ? `La fecha de inicio debe estar dentro del periodo seleccionado (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
          : '',
    endDate:
      submitted && endBeforeStart
        ? 'La fecha de fin no puede ser anterior a la de inicio.'
        : submitted && !Number.isNaN(endYear) && endYear !== yearNum
          ? `La fecha de fin debe ser del año ${values.year}.`
          : submitted && isEndDateOut
            ? `La fecha de fin debe estar dentro del periodo seleccionado (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
            : '',
  };

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!eventId || !values.name.trim() || !values.period.trim() || !values.status.trim()) return;
    if (endBeforeStart) return;
    if (!Number.isNaN(startYear) && startYear !== yearNum) return;
    if (!Number.isNaN(endYear) && endYear !== yearNum) return;
    if (isStartDateOut || isEndDateOut) return;

    const payload: CreateEventEditionPayload = {
      name: values.name.trim(),
      year: Number(values.year) || CURRENT_YEAR,
      period: values.period,
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
      cover,
    };

    try {
      await editions.createEdition(eventId, payload);
      navigate('/admin/events/editions', { state: { feedback: { type: 'success', message: 'Edición creada correctamente.' } } });
    } catch (err) {
      const message = err instanceof ApiClientError && err.message
        ? err.message
        : translateApiError(err, 'No se pudo crear la edición. Intenta de nuevo.');
      setError(message);
    }
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: 'Crear edición', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        <Card className="space-y-[var(--space-4)]">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
              Crear edición de evento
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Selecciona el evento y registra la edición (año, periodo, fechas y estado).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AdminSelectField
                label="Evento"
                value={eventId}
                options={eventOptions}
                onChange={(value) => setEventId(value)}
                disabled={!eventIdInitialized}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-none bg-[var(--surface-base)] text-[length:var(--text-sm)]"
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
                className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <Input
              label="Año"
              type="number"
              value={values.year}
              onChange={(e) => setField('year', e.target.value)}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
            />

            <AdminSelectField
              label="Periodo"
              value={values.period}
              options={PERIOD_OPTIONS}
              onChange={(value) => setField('period', value)}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-none bg-[var(--surface-base)] text-[length:var(--text-sm)]"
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
              className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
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
              className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
            />

            <div className="sm:col-span-2">
              <AdminSelectField
                label="Estado"
                value={values.status}
                options={STATUS_OPTIONS}
                onChange={(value) => setField('status', value)}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-none bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                labelClassName="font-semibold"
              />
            </div>
          </div>
        </Card>

        <Card><EventCoverField value={cover} onChange={setCover} disabled={editions.isMutating} /></Card>

        <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
          <CancelButton
            onClick={() => navigate('/admin/events/editions')}
            disabled={editions.isMutating}
            className="h-10 px-5 text-xs font-bold shadow-[var(--shadow-card)]"
          />
          <Button
            type="submit"
            variant="navy"
            disabled={editions.isMutating}
            className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            <Plus size={16} aria-hidden="true" />
            {editions.isMutating ? 'Creando...' : 'Crear edición'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}

export default AdminEventEditionFormPage;
