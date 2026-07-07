/* src/presentation/pages/admin/AdminCallFormPage.tsx */
import { type FormEvent, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, AlertCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useSearchCalls } from '../../hooks/admin/useSearchCalls';

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function AdminCallFormPage() {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    editions,
    createCall,
    isMutating,
  } = useSearchCalls();

  // Estados del formulario
  const [selectedEditionId, setSelectedEditionId] = useState('');
  const [values, setValues] = useState({
    title: '',
    startDate: '',
    endDate: '',
    description: '',
    rules: '',
    requirements: '',
    maxTeamSize: '4',
  });

  const editionOptions = useMemo(() => {
    const list = editions
      .filter((ed) => ed.event.type === 'PITCH_COMPETITION' && (ed.status === 'DRAFT' || ed.status === 'OPEN'))
      .map((ed) => ({ value: ed.id, label: `${ed.name} (${ed.status === 'DRAFT' ? 'Borrador' : 'Abierta'})` }));
    if (list.length === 0) {
      return [{ value: 'NONE', label: 'No hay ediciones disponibles', disabled: true }];
    }
    return list;
  }, [editions]);

  // Obtener datos de la edición seleccionada para las validaciones de fecha
  const selectedEdition = useMemo(() => {
    if (!selectedEditionId || selectedEditionId === 'NONE') return null;
    return editions.find((ed) => ed.id === selectedEditionId) ?? null;
  }, [editions, selectedEditionId]);

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  // Validaciones
  const yearNum = selectedEdition ? selectedEdition.year : NaN;
  const startYear = values.startDate ? new Date(values.startDate).getFullYear() : NaN;
  const endYear = values.endDate ? new Date(values.endDate).getFullYear() : NaN;
  const endBeforeStart = new Date(values.endDate).getTime() < new Date(values.startDate).getTime();

  const isMidYear = selectedEdition ? selectedEdition.period === 'MID_YEAR' : false;
  const minPeriodDate = selectedEdition ? (isMidYear ? `${yearNum}-01-01` : `${yearNum}-07-01`) : '';
  const maxPeriodDate = selectedEdition ? (isMidYear ? `${yearNum}-06-30` : `${yearNum}-12-31`) : '';

  const isStartDateOut = selectedEdition && values.startDate && (values.startDate < minPeriodDate || values.startDate > maxPeriodDate);
  const isEndDateOut = selectedEdition && values.endDate && (values.endDate < minPeriodDate || values.endDate > maxPeriodDate);

  const isStartDateBeforeEdition = selectedEdition && values.startDate && (values.startDate < selectedEdition.startDate);
  const isEndDateAfterEdition = selectedEdition && values.endDate && (values.endDate > selectedEdition.endDate);

  const errors = {
    edition: submitted && (!selectedEditionId || selectedEditionId === 'NONE') ? 'Selecciona una edición de destino.' : '',
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    startDate:
      submitted && !values.startDate
        ? 'Ingresa la fecha de inicio.'
        : submitted && selectedEdition && !Number.isNaN(startYear) && startYear !== yearNum
          ? `La fecha de inicio debe ser del año ${yearNum}.`
          : submitted && isStartDateOut
            ? `La fecha de inicio debe estar dentro del periodo de la edición (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
            : submitted && isStartDateBeforeEdition
              ? `La fecha no puede ser anterior al inicio de la edición (${formatDate(selectedEdition.startDate)}).`
              : '',
    endDate:
      submitted && !values.endDate
        ? 'Ingresa la fecha de fin.'
        : submitted && endBeforeStart
          ? 'La fecha de fin no puede ser anterior a la de inicio.'
          : submitted && selectedEdition && !Number.isNaN(endYear) && endYear !== yearNum
            ? `La fecha de fin debe ser del año ${yearNum}.`
            : submitted && isEndDateOut
              ? `La fecha de fin debe estar dentro del periodo de la edición (${isMidYear ? '01 Ene - 30 Jun' : '01 Jul - 31 Dic'}).`
              : submitted && isEndDateAfterEdition
                ? `La fecha no puede ser posterior al fin de la edición (${formatDate(selectedEdition.endDate)}).`
                : '',
    maxTeamSize: submitted && (Number(values.maxTeamSize) < 1 || Number.isNaN(Number(values.maxTeamSize))) ? 'Ingresa un tamaño válido.' : '',
  };

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!selectedEditionId || selectedEditionId === 'NONE' || !values.title.trim() || !values.startDate || !values.endDate) return;
    if (endBeforeStart) return;
    if (selectedEdition && !Number.isNaN(startYear) && startYear !== yearNum) return;
    if (selectedEdition && !Number.isNaN(endYear) && endYear !== yearNum) return;
    if (isStartDateOut || isEndDateOut) return;
    if (isStartDateBeforeEdition || isEndDateAfterEdition) return;

    try {
      await createCall(selectedEditionId, {
        title: values.title.trim(),
        startDate: values.startDate,
        endDate: values.endDate,
        description: values.description.trim() || undefined,
        rules: values.rules.trim() || undefined,
        requirements: values.requirements.trim() || undefined,
        maxTeamSize: Number(values.maxTeamSize) || undefined,
      });

      navigate('/admin/calls', { state: { feedback: { type: 'success', message: 'Convocatoria creada correctamente.' } } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la convocatoria.');
    }
  };

  const labelClassName = 'text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)] font-semibold';

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Convocatorias', href: '/admin/calls' },
        { label: 'Nueva convocatoria', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        {/* Sección de Destino (Edición) */}
        <Card className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Asociación de Convocatoria
          </h2>
          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            <div className="space-y-1.5">
              <AdminSelectField
                label="Edición de destino"
                value={selectedEditionId}
                options={editionOptions}
                disabled={isMutating || editionOptions[0]?.value === 'NONE'}
                onChange={setSelectedEditionId}
                placeholder={editionOptions[0]?.value === 'NONE' ? 'No hay edición' : 'Selecciona una edición...'}
                labelClassName={labelClassName}
                triggerClassName="h-[48px] rounded-[var(--radius-lg)]"
              />
              {errors.edition && <p className="text-[11px] text-[var(--color-danger)] ml-4">{errors.edition}</p>}
            </div>
          </div>

          {selectedEdition && (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-4 border-l-4 border-[var(--color-brand-500)] text-xs text-[var(--text-secondary)]">
              <AlertCircle size={16} className="shrink-0 text-[var(--color-brand-500)] mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-[var(--text-primary)]">Información de la Edición Seleccionada:</p>
                <p>Año: <strong>{selectedEdition.year}</strong> | Periodo: <strong>{selectedEdition.period === 'MID_YEAR' ? 'Mitad de año' : 'Fin de año'}</strong></p>
                <p>Rango de vigencia de la edición: desde el <strong>{formatDate(selectedEdition.startDate)}</strong> hasta el <strong>{formatDate(selectedEdition.endDate)}</strong>.</p>
                <p className="text-[11px] text-[var(--text-muted)] font-medium">Las fechas de la convocatoria deben estar comprendidas estrictamente dentro de este rango y del año correspondiente.</p>
              </div>
            </div>
          )}
        </Card>

        {/* Datos de la Convocatoria */}
        <Card className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Datos de la Convocatoria
          </h2>

          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            <Input
              label="Título de la convocatoria"
              value={values.title}
              error={errors.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="Ej. Convocatoria Proyectos de Fin de Grado"
              labelClassName={labelClassName}
            />

            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3">
              <Input
                label="Fecha de inicio"
                type="date"
                value={values.startDate}
                error={errors.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                labelClassName={labelClassName}
              />

              <Input
                label="Fecha de fin"
                type="date"
                value={values.endDate}
                error={errors.endDate}
                onChange={(e) => setField('endDate', e.target.value)}
                labelClassName={labelClassName}
              />

              <Input
                label="Tamaño máximo de equipo"
                type="number"
                min="1"
                max="10"
                value={values.maxTeamSize}
                error={errors.maxTeamSize}
                onChange={(e) => setField('maxTeamSize', e.target.value)}
                labelClassName={labelClassName}
              />
            </div>

            <Textarea
              label="Descripción de la convocatoria"
              value={values.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Escribe aquí los detalles generales de la convocatoria..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Bases / Reglas"
              value={values.rules}
              onChange={(e) => setField('rules', e.target.value)}
              placeholder="Normas, lineamientos de formato y condiciones..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Requisitos"
              value={values.requirements}
              onChange={(e) => setField('requirements', e.target.value)}
              placeholder="Requisitos de elegibilidad, perfiles esperados y documentos necesarios..."
              labelClassName={labelClassName}
            />
          </div>
        </Card>

        {/* Acciones del Formulario */}
        <div className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            disabled={isMutating}
            onClick={() => navigate('/admin/calls')}
            className="h-10 px-5 text-xs font-bold"
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="navy"
            disabled={isMutating}
            className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            <Save size={16} aria-hidden="true" />
            {isMutating ? 'Guardando...' : 'Crear convocatoria'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}
