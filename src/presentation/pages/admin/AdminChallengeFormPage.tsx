/* src/presentation/pages/admin/AdminChallengeFormPage.tsx */
import { type FormEvent, useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, AlertCircle } from 'lucide-react';

const PERIOD_LABELS: Record<string, string> = {
  MID_YEAR: 'Mitad de año',
  END_YEAR: 'Fin de año',
};

function formatDate(value?: string | null): string {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { AdminSelectField } from '../../components/admin/AdminSelectField';
import { FeedbackAlert } from '../../components/ui/FeedbackAlert';
import { useSearchChallenges } from '../../hooks/admin/useSearchChallenges';
import { container } from '@infrastructure/di/container';

export function AdminChallengeFormPage() {
  const navigate = useNavigate();
  const { editionId, challengeId } = useParams();
  const [editing, setEditing] = useState(false);
  const [editStatus, setEditStatus] = useState<string>();
  const isEdit = Boolean(editionId && challengeId);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [innovationLines, setInnovationLines] = useState<{ code: string; name: string }[]>([]);

  const {
    editions,
    createChallenge,
    isMutating,
  } = useSearchChallenges();

  // Estados del formulario
  const [selectedEditionId, setSelectedEditionId] = useState('');
  const [values, setValues] = useState({
    title: '',
    problemStatement: '',
    description: '',
    expectedOutcome: '',
    sponsor: '',
    innovationLineCode: '',
  });

  // Cargar líneas de innovación para el dropdown
  useEffect(() => {
    let active = true;
    void container.innovationLines.list.execute().then((lines) => {
      if (active) setInnovationLines(lines);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editionId || !challengeId) return;
    const controller = new AbortController();
    void container.events.listChallenges.execute(editionId, controller.signal).then((items) => {
      if (controller.signal.aborted) return;
      const challenge = items.find((item) => item.id === challengeId);
      if (!challenge) {
        setError('No se encontró el reto en esta edición.');
        return;
      }
      setSelectedEditionId(editionId);
      setEditStatus(challenge.status);
      setValues({
        title: challenge.title,
        problemStatement: challenge.problemStatement ?? '',
        description: challenge.description ?? '',
        expectedOutcome: challenge.expectedOutcome ?? '',
        sponsor: challenge.sponsor ?? '',
        innovationLineCode: challenge.innovationLineCode ?? '',
      });
    }).catch(() => {
      if (!controller.signal.aborted) setError('No se pudo cargar el reto.');
    });
    return () => controller.abort();
  }, [editionId, challengeId]);

  const editionOptions = useMemo(() => {
    const list = editions
      .filter((ed) => ed.event.type === 'INNOVATION_CHALLENGE' && (ed.status === 'DRAFT' || ed.status === 'OPEN' || ed.id === editionId))
      .map((ed) => ({ value: ed.id, label: `${ed.name} (${ed.status === 'DRAFT' ? 'Borrador' : 'Abierta'})` }));
    if (list.length === 0) {
      return [{ value: 'NONE', label: 'No hay ediciones disponibles', disabled: true }];
    }
    return list;
  }, [editions, editionId]);

  // Obtener datos de la edición seleccionada
  const selectedEdition = useMemo(() => {
    if (!selectedEditionId || selectedEditionId === 'NONE') return null;
    return editions.find((ed) => ed.id === selectedEditionId) ?? null;
  }, [editions, selectedEditionId]);

  const lineOptions = useMemo(() => {
    return innovationLines.map((l) => ({ value: l.code, label: `${l.code} - ${l.name}` }));
  }, [innovationLines]);

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  // Validaciones
  const errors = {
    edition: submitted && (!selectedEditionId || selectedEditionId === 'NONE') ? 'Selecciona una edición de destino.' : '',
    title: submitted && !values.title.trim() ? 'Ingresa un título.' : '',
    problemStatement: submitted && !values.problemStatement.trim() ? 'Ingresa la declaración del problema.' : '',
    innovationLineCode: submitted && !isEdit && !values.innovationLineCode ? 'Selecciona una línea de innovación.' : '',
  };

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    setSubmitted(true);
    setError(null);

    if (!selectedEditionId || selectedEditionId === 'NONE' || !values.title.trim() || !values.problemStatement.trim() || (!isEdit && !values.innovationLineCode) || editing || (isEdit && !['DRAFT', 'OPEN'].includes(editStatus ?? ''))) return;

    try {
      const payload = {
        title: values.title.trim(),
        problemStatement: values.problemStatement.trim(),
        description: values.description.trim() || undefined,
        expectedOutcome: values.expectedOutcome.trim() || undefined,
        sponsor: values.sponsor.trim() || undefined,
        innovationLineCode: values.innovationLineCode || undefined,
      };
      if (editionId && challengeId) {
        setEditing(true);
        await container.events.updateChallenge.execute(editionId, challengeId, payload);
      } else {
        await createChallenge(selectedEditionId, payload);
      }

      navigate('/admin/challenges', { state: { feedback: { type: 'success', message: isEdit ? 'Reto actualizado correctamente.' : 'Reto creado correctamente.' } } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el reto.');
    } finally {
      setEditing(false);
    }
  };

  const labelClassName = 'text-xs tracking-[var(--tracking-label)] text-[var(--text-muted)] font-semibold';

  return (
    <PageWrapper
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Retos', href: '/admin/challenges' },
        { label: isEdit ? 'Editar reto' : 'Nuevo reto', active: true },
      ]}
      className="pb-20"
    >
      {error && <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-5)]">
        {/* Asociación del Reto (Edición) */}
        <Card className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Asociación de Reto de Innovación
          </h2>
          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            <div className="space-y-1.5">
              <AdminSelectField
                label="Edición de destino"
                value={selectedEditionId}
                options={editionOptions}
                disabled={isEdit || isMutating || editionOptions[0]?.value === 'NONE'}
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
                <p>Año: <strong>{selectedEdition.year}</strong> | Periodo: <strong>{PERIOD_LABELS[selectedEdition.period] || selectedEdition.period}</strong></p>
                <p>Rango de vigencia de la edición: desde el <strong>{formatDate(selectedEdition.startDate)}</strong> hasta el <strong>{formatDate(selectedEdition.endDate)}</strong>.</p>
              </div>
            </div>
          )}
        </Card>

        {/* Datos del Reto */}
        <Card className="space-y-[var(--space-4)]">
          <h2 className="text-sm font-black uppercase tracking-[var(--tracking-label)] text-[var(--text-primary)]">
            Datos del Reto
          </h2>

          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Input
                  label="Título del reto"
                  value={values.title}
                  error={errors.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="Ej. Optimización de rutas de transporte autónomo"
                  labelClassName={labelClassName}
                />
              </div>

              <div className="space-y-1.5">
                <AdminSelectField
                  label="Línea de Innovación"
                  value={values.innovationLineCode}
                  options={lineOptions}
                  onChange={(val) => setField('innovationLineCode', val)}
                  disabled={isMutating}
                  labelClassName={labelClassName}
                  triggerClassName="h-[48px] rounded-[var(--radius-lg)]"
                />
                {errors.innovationLineCode && <p className="text-[11px] text-[var(--color-danger)] ml-4">{errors.innovationLineCode}</p>}
              </div>
            </div>

            <Input
              label="Patrocinador / Sponsor"
              value={values.sponsor}
              onChange={(e) => setField('sponsor', e.target.value)}
              placeholder="Nombre de la empresa u organización proponente (opcional)"
              labelClassName={labelClassName}
            />

            <Textarea
              label="Declaración del problema (Problem Statement)"
              value={values.problemStatement}
              error={errors.problemStatement}
              onChange={(e) => setField('problemStatement', e.target.value)}
              placeholder="Describe con precisión cuál es el problema que los equipos de estudiantes deberán resolver..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Descripción detallada"
              value={values.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Información de contexto, recursos disponibles u otros detalles del reto..."
              labelClassName={labelClassName}
            />

            <Textarea
              label="Resultado esperado (Expected Outcome)"
              value={values.expectedOutcome}
              onChange={(e) => setField('expectedOutcome', e.target.value)}
              placeholder="¿Qué prototipo, análisis, software o solución final se espera que entreguen los equipos?..."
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
            onClick={() => navigate('/admin/challenges')}
            className="h-10 px-5 text-xs font-bold"
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="navy"
            disabled={isMutating || editing || (isEdit && !['DRAFT', 'OPEN'].includes(editStatus ?? ''))}
            className="h-10 px-5 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
          >
            <Save size={16} aria-hidden="true" />
            {isMutating || editing ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear reto'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
}
