import { EventCoverField } from '@presentation/components/events/EventCoverField';
/* src/presentation/pages/admin/AdminCallFormPage.tsx */
import { type FormEvent, useState, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Save, AlertCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useSearchCalls } from '../../hooks/admin/useSearchCalls';
import type { EventCallSummary } from '@domain';

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export function AdminCallFormPage() {
  const [cover, setCover] = useState<File>();
  const navigate = useNavigate();
  const { callId } = useParams<{ callId: string }>();
  const location = useLocation();
  // La convocatoria a editar viaja por router state (no existe GET-by-id):
  // se pasa desde la fila de la tabla al abrir "Editar".
  const editingCall = (location.state as { call?: EventCallSummary } | null)?.call ?? null;
  const isEditMode = Boolean(callId);

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    editions,
    createCall,
    updateCall,
    isMutating,
  } = useSearchCalls();

  // Estados del formulario
  const [selectedEditionId, setSelectedEditionId] = useState(editingCall?.editionId ?? '');
  const [values, setValues] = useState({
    title: editingCall?.title ?? '',
    startDate: editingCall?.startDate ?? '',
    endDate: editingCall?.endDate ?? '',
    description: editingCall?.description ?? '',
    rules: editingCall?.rules ?? '',
    requirements: editingCall?.requirements ?? '',
    maxTeamSize: editingCall?.maxTeamSize ? String(editingCall.maxTeamSize) : '4',
  });

  // Reglas del backend para editar una convocatoria OPEN: los textos se pueden
  // cambiar libremente, pero la fecha de inicio no, y fin/equipo solo se pueden
  // extender o aumentar, nunca reducir (DRAFT permite editar todo; CLOSED/ARCHIVED no se edita).
  const isOpenCall = isEditMode && editingCall?.status === 'OPEN';
  const isLockedCall = isEditMode && (editingCall?.status === 'CLOSED' || editingCall?.status === 'ARCHIVED');
  const originalEndDate = editingCall?.endDate ?? '';
  const originalMaxTeamSize = editingCall?.maxTeamSize ?? 1;

  const editionOptions = useMemo(() => {
    const list = editions
      .filter((ed) => ed.event.type === 'PITCH_COMPETITION' && (ed.status === 'DRAFT' || ed.status === 'OPEN'))
      .map((ed) => ({ value: ed.id, label: `${ed.name} (${ed.status === 'DRAFT' ? 'Borrador' : 'Abierta'})` }));
    if (list.length === 0) {
      return [{ value: 'NONE', label: 'No hay ediciones disponibles', disabled: true }];
    }
    return list;
  }, [editions]);

  // Obtener datos de la edición seleccionada para las validaciones de fecha.
  // En edición, la convocatoria ya trae su propia edición embebida (`edition`);
  // en creación se resuelve desde el catálogo cargado por el hook.
  const selectedEdition = useMemo(() => {
    if (isEditMode) return editingCall?.edition ?? null;
    if (!selectedEditionId || selectedEditionId === 'NONE') return null;
    return editions.find((ed) => ed.id === selectedEditionId) ?? null;
  }, [isEditMode, editingCall, editions, selectedEditionId]);

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  // Validaciones
  const yearNum = selectedEdition ? selectedEdition.year : NaN;
  const startYear = values.startDate ? new Date(values.startDate).getUTCFullYear() : NaN;
  const endYear = values.endDate ? new Date(values.endDate).getUTCFullYear() : NaN;
  const endBeforeStart = new Date(values.endDate).getTime() < new Date(values.startDate).getTime();

  const isMidYear = selectedEdition ? selectedEdition.period === 'MID_YEAR' : false;
  const minPeriodDate = selectedEdition ? (isMidYear ? `${yearNum}-01-01` : `${yearNum}-07-01`) : '';
  const maxPeriodDate = selectedEdition ? (isMidYear ? `${yearNum}-06-30` : `${yearNum}-12-31`) : '';

  const isStartDateOut = selectedEdition && values.startDate && (values.startDate < minPeriodDate || values.startDate > maxPeriodDate);
  const isEndDateOut = selectedEdition && values.endDate && (values.endDate < minPeriodDate || values.endDate > maxPeriodDate);

  const isStartDateBeforeEdition = selectedEdition && values.startDate && (values.startDate < (selectedEdition.startDate ?? ''));
  const isEndDateAfterEdition = selectedEdition && values.endDate && (values.endDate > (selectedEdition.endDate ?? ''));

  const isEndDateShrinking = isOpenCall && values.endDate && originalEndDate && values.endDate < originalEndDate;
  const isTeamSizeShrinking = isOpenCall && Number(values.maxTeamSize) < originalMaxTeamSize;

  const errors = {
    edition: submitted && !isEditMode && (!selectedEditionId || selectedEditionId === 'NONE') ? 'Selecciona una edición de destino.' : '',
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
                : submitted && isEndDateShrinking
                  ? `Una convocatoria abierta solo permite extender la fecha de fin (actual: ${formatDate(originalEndDate)}).`
                  : '',
    maxTeamSize:
      submitted && (Number(values.maxTeamSize) < 1 || Number.isNaN(Number(values.maxTeamSize)))
        ? 'Ingresa un tamaño válido.'
        : submitted && isTeamSizeShrinking
          ? `Una convocatoria abierta solo permite aumentar el tamaño de equipo (actual: ${originalMaxTeamSize}).`
          : '',
  };

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!isEditMode && (!selectedEditionId || selectedEditionId === 'NONE')) return;
    if (!values.title.trim() || !values.startDate || !values.endDate) return;
    if (endBeforeStart) return;
    if (selectedEdition && !Number.isNaN(startYear) && startYear !== yearNum) return;
    if (selectedEdition && !Number.isNaN(endYear) && endYear !== yearNum) return;
    if (isStartDateOut || isEndDateOut) return;
    if (isStartDateBeforeEdition || isEndDateAfterEdition) return;
    if (isEndDateShrinking || isTeamSizeShrinking) return;

    const payload = {
      title: values.title.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      description: values.description.trim() || undefined,
      rules: values.rules.trim() || undefined,
      requirements: values.requirements.trim() || undefined,
      maxTeamSize: Number(values.maxTeamSize) || undefined,
      cover,
    };

    try {
      if (isEditMode && editingCall) {
        await updateCall(editingCall.editionId, editingCall.id, payload);
        navigate('/admin/calls', { state: { feedback: { type: 'success', message: 'Convocatoria actualizada correctamente.' } } });
      } else {
        await createCall(selectedEditionId, payload);
        navigate('/admin/calls', { state: { feedback: { type: 'success', message: 'Convocatoria creada correctamente.' } } });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `No se pudo ${isEditMode ? 'actualizar' : 'crear'} la convocatoria.`);
    }
  };

  const labelClassName = 'text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)] font-semibold';

  // Acceso directo por URL a /admin/calls/:callId/edit sin haber navegado desde
  // la tabla (sin state.call): no hay endpoint GET-by-id, así que se redirige.
  if (isEditMode && !editingCall) {
    return (
      <PageWrapper breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Convocatorias', href: '/admin/calls' }]} className="pb-20">
        <FeedbackAlert type="error" message="Abre la convocatoria a editar desde la tabla de Convocatorias." />
        <div className="mt-4">
          <Button type="button" variant="navy" onClick={() => navigate('/admin/calls')} className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)]">
            Volver a Convocatorias
          </Button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Convocatorias', href: '/admin/calls' },
        { label: isEditMode ? 'Editar convocatoria' : 'Nueva convocatoria', active: true },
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
          {isEditMode ? (
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Edición: <strong>{editingCall?.edition?.name ?? 'Sin edición'}</strong> — no puede reasignarse al editar.
            </p>
          ) : (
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
          )}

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

          {isOpenCall && (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] bg-[var(--color-warning-bg)] p-4 border-l-4 border-[var(--color-warning)] text-xs text-[var(--text-secondary)]">
              <AlertCircle size={16} className="shrink-0 text-[var(--color-warning)] mt-0.5" />
              <p>Esta convocatoria está <strong>abierta</strong>: la fecha de inicio no puede cambiarse, y la fecha de fin y el tamaño de equipo solo pueden mantenerse o aumentarse.</p>
            </div>
          )}

          {isLockedCall && (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] p-4 border-l-4 border-[var(--color-danger)] text-xs text-[var(--text-secondary)]">
              <AlertCircle size={16} className="shrink-0 text-[var(--color-danger)] mt-0.5" />
              <p>Esta convocatoria está <strong>{editingCall?.status === 'CLOSED' ? 'cerrada' : 'archivada'}</strong> y ya no admite ediciones.</p>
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
              disabled={isLockedCall}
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
                disabled={isLockedCall || isOpenCall}
                onChange={(e) => setField('startDate', e.target.value)}
                labelClassName={labelClassName}
              />

              <Input
                label="Fecha de fin"
                type="date"
                value={values.endDate}
                error={errors.endDate}
                disabled={isLockedCall}
                min={isOpenCall ? originalEndDate : undefined}
                onChange={(e) => setField('endDate', e.target.value)}
                labelClassName={labelClassName}
              />

              <Input
                label="Tamaño máximo de equipo"
                type="number"
                min={isOpenCall ? originalMaxTeamSize : 1}
                max="10"
                value={values.maxTeamSize}
                error={errors.maxTeamSize}
                disabled={isLockedCall}
                onChange={(e) => setField('maxTeamSize', e.target.value)}
                labelClassName={labelClassName}
              />
            </div>

            <Textarea
              label="Descripción de la convocatoria"
              value={values.description}
              disabled={isLockedCall}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Escribe aquí los detalles generales de la convocatoria..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Bases / Reglas"
              value={values.rules}
              disabled={isLockedCall}
              onChange={(e) => setField('rules', e.target.value)}
              placeholder="Normas, lineamientos de formato y condiciones..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Requisitos"
              value={values.requirements}
              disabled={isLockedCall}
              onChange={(e) => setField('requirements', e.target.value)}
              placeholder="Requisitos de elegibilidad, perfiles esperados y documentos necesarios..."
              labelClassName={labelClassName}
            />
          </div>
        </Card>

        <Card><EventCoverField value={cover} onChange={setCover} disabled={isLockedCall || isMutating} current={editingCall ? { kind: 'call', id: editingCall.id } : undefined} /></Card>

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
            disabled={isMutating || isLockedCall}
            className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            <Save size={16} aria-hidden="true" />
            {isMutating ? 'Guardando...' : isEditMode ? 'Guardar cambios' : 'Crear convocatoria'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}
