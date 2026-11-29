import { EventCoverField } from '@presentation/components/events/EventCoverField';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { Loading } from '../../components/ui/Spinner';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { useEventEditions } from '../../hooks/admin/useEventEditions';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';

const PERIOD_OPTIONS = [
  { value: 'MID_YEAR', label: 'Mitad de año' },
  { value: 'END_YEAR', label: 'Fin de año' },
];

const EDITION_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Borrador' },
  { value: 'OPEN', label: 'Abierta' },
  { value: 'CLOSED', label: 'Cerrada' },
  { value: 'ARCHIVED', label: 'Archivada' },
];

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiClientError && err.message ? err.message : translateApiError(err, fallback);
}

export function AdminEventEditionManagePage() {
  const [cover, setCover] = useState<File>();
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const editions = useEventEditions();
  const edition = editions.editions.find((item) => item.id === editionId) ?? null;
  const isDraft = edition?.status === 'DRAFT';

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // --- Edición de campos base (solo mientras está en Borrador) ---
  const [fields, setFields] = useState({ name: '', year: '', period: 'MID_YEAR', startDate: '', endDate: '' });
  const [fieldsHydrated, setFieldsHydrated] = useState(false);
  const [fieldsSubmitted, setFieldsSubmitted] = useState(false);

  useEffect(() => {
    if (!edition || fieldsHydrated) return;
    setFields({
      name: edition.name,
      year: String(edition.year),
      period: edition.period,
      startDate: edition.startDate.slice(0, 10),
      endDate: edition.endDate.slice(0, 10),
    });
    setFieldsHydrated(true);
  }, [edition, fieldsHydrated]);

  const setField = (field: keyof typeof fields, value: string) => setFields((c) => ({ ...c, [field]: value }));
  const yearNum = Number(fields.year);
  const startYear = fields.startDate ? new Date(fields.startDate).getUTCFullYear() : NaN;
  const endYear = fields.endDate ? new Date(fields.endDate).getUTCFullYear() : NaN;
  const endBeforeStart = new Date(fields.endDate).getTime() < new Date(fields.startDate).getTime();

  const isMidYear = fields.period === 'MID_YEAR';
  const minPeriodDate = isMidYear ? `${yearNum}-01-01` : `${yearNum}-07-01`;
  const maxPeriodDate = isMidYear ? `${yearNum}-06-30` : `${yearNum}-12-31`;

  const isStartDateOut = fields.startDate && (fields.startDate < minPeriodDate || fields.startDate > maxPeriodDate);
  const isEndDateOut = fields.endDate && (fields.endDate < minPeriodDate || fields.endDate > maxPeriodDate);

  const fieldErrors = {
    name: fieldsSubmitted && !fields.name.trim() ? 'Ingresa un nombre.' : '',
    startDate:
      fieldsSubmitted && !Number.isNaN(startYear) && startYear !== yearNum
        ? `La fecha de inicio debe ser del año ${fields.year}.`
        : fieldsSubmitted && isStartDateOut
          ? `La fecha de inicio debe estar dentro del periodo seleccionado (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
          : '',
    endDate:
      fieldsSubmitted && endBeforeStart
        ? 'La fecha de fin no puede ser anterior a la de inicio.'
        : fieldsSubmitted && !Number.isNaN(endYear) && endYear !== yearNum
          ? `La fecha de fin debe ser del año ${fields.year}.`
          : fieldsSubmitted && isEndDateOut
            ? `La fecha de fin debe estar dentro del periodo seleccionado (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
            : '',
  };

  const handleSaveFields = async (evt: FormEvent) => {
    evt.preventDefault();
    setFieldsSubmitted(true);
    if (!edition || !fields.name.trim() || endBeforeStart) return;
    if (!Number.isNaN(startYear) && startYear !== yearNum) return;
    if (!Number.isNaN(endYear) && endYear !== yearNum) return;
    if (isStartDateOut || isEndDateOut) return;
    try {
      await editions.updateEdition(edition.event.id, edition.id, {
        name: fields.name.trim(),
        year: Number(fields.year) || edition.year,
        period: fields.period,
        startDate: fields.startDate,
        endDate: fields.endDate,
        cover,
      });
      setFeedback({ type: 'success', message: 'Edición actualizada correctamente.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar la edición.') });
    }
  };

  // --- Estado de la edición ---
  const [status, setStatus] = useState('DRAFT');
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  useEffect(() => {
    if (edition) setStatus(edition.status);
  }, [edition]);

  const handleSaveStatus = async () => {
    if (!edition || !status) return;
    setIsSavingStatus(true);
    try {
      await editions.changeStatus(edition.event.id, edition.id, status);
      setFeedback({ type: 'success', message: 'Estado de la edición actualizado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: errorMessage(err, 'No se pudo actualizar el estado.') });
    } finally {
      setIsSavingStatus(false);
    }
  };

  if (editions.isLoading && !edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Gestionar edición', active: true },
        ]}
        className="pb-20"
      >
        <Loading message="Cargando edición..." />
      </PageWrapper>
    );
  }

  if (!edition) {
    return (
      <PageWrapper
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Ediciones', href: '/admin/events/editions' },
          { label: 'Edición no encontrada', active: true },
        ]}
        className="pb-20"
      >
        <div className="rounded-[var(--radius-lg)] bg-[var(--surface-base)] p-[var(--space-6)] text-center shadow-[var(--shadow-card)]">
          <p className="font-bold text-[var(--text-secondary)]">La edición solicitada no existe o no se pudo cargar.</p>
          <Button type="button" variant="navy" onClick={() => navigate('/admin/events/editions')} className="mt-4 h-10 px-5 text-xs font-bold">
            Volver a ediciones
          </Button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Ediciones', href: '/admin/events/editions' },
        { label: edition.name, active: true },
      ]}
      className="pb-20"
    >
      {feedback && (
        <FeedbackAlert
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="flex flex-col gap-[var(--space-5)]">
        {/* Configuración básica de la edición (solo editable en borrador) */}
        <Card>
          <form onSubmit={handleSaveFields} className="space-y-[var(--space-4)]">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
                Datos de la edición
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {isDraft
                  ? 'Modifica los parámetros básicos de la edición.'
                  : 'Los datos básicos no pueden editarse una vez que la edición ha salido del estado borrador.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Nombre de edición"
                  value={fields.name}
                  onChange={(e) => setField('name', e.target.value)}
                  disabled={!isDraft}
                  error={fieldErrors.name}
                  labelClassName="font-semibold"
                  className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                />
              </div>

              <Input
                label="Año"
                type="number"
                value={fields.year}
                onChange={(e) => setField('year', e.target.value)}
                disabled={!isDraft}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              />

              <AdminSelectField
                label="Periodo"
                value={fields.period}
                options={PERIOD_OPTIONS}
                onChange={(val) => setField('period', val)}
                disabled={!isDraft}
                triggerClassName="h-[46px] rounded-[var(--radius-md)] border-none bg-[var(--surface-base)] text-[length:var(--text-sm)]"
                labelClassName="font-semibold"
              />

              <Input
                label="Fecha de inicio"
                type="date"
                value={fields.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                disabled={!isDraft}
                error={fieldErrors.startDate}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              />

              <Input
                label="Fecha de fin"
                type="date"
                value={fields.endDate}
                onChange={(e) => setField('endDate', e.target.value)}
                disabled={!isDraft}
                error={fieldErrors.endDate}
                labelClassName="font-semibold"
                className="h-[46px] rounded-[var(--radius-md)] bg-[var(--surface-base)] text-[length:var(--text-sm)]"
              />
            </div>

            <EventCoverField value={cover} onChange={setCover} disabled={!isDraft || editions.isMutating} current={edition ? { kind: 'edition', id: edition.id } : undefined} />

            {isDraft && (
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="navy"
                  className="h-10 border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
                >
                  Guardar cambios
                </Button>
              </div>
            )}
          </form>
        </Card>

        {/* Estado global de la edición */}
        <Card className="h-fit space-y-[var(--space-4)]">
          <div>
            <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
              Estado de la edición
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Controla la visibilidad y acceso global de los usuarios a esta edición.
            </p>
          </div>

          <AdminSelectField
            label="Estado"
            value={status}
            options={EDITION_STATUS_OPTIONS}
            onChange={(val) => setStatus(val)}
            triggerClassName="h-[46px] rounded-[var(--radius-md)] border-none bg-[var(--surface-base)] text-[length:var(--text-sm)]"
            labelClassName="font-semibold"
          />

          <div className="flex justify-end">
            <Button
              type="button"
              variant="navy"
              disabled={isSavingStatus}
              onClick={handleSaveStatus}
              className="h-[46px] border border-[var(--border-brand)] px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
            >
              <Save size={16} aria-hidden="true" />
              {isSavingStatus ? 'Guardando...' : 'Guardar estado'}
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-5 flex justify-end">
        <Button type="button" variant="outlined" onClick={() => navigate('/admin/events/editions')} className="h-10 border-transparent px-5 text-xs font-bold shadow-[var(--shadow-card)]">
          Volver a ediciones
        </Button>
      </div>
    </PageWrapper>
  );
}

export default AdminEventEditionManagePage;
