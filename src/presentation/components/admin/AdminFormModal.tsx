import { type FormEvent, useEffect, useId, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { isMobile } from 'react-device-detect';
import { Save, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { CancelButton } from '../ui/CancelButton';
import { FormModalShell } from '../ui/FormModalShell';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Modal } from '../ui/Modal';
import { FeedbackAlert } from '../ui/FeedbackAlert';
import { AdminSelectField } from './AdminSelectField';
import { CAMPUS_OPTIONS, NO_SELECTION_VALUE } from './userFormConfig';

// Project Form helpers
function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function mapIdToCode(idOrCode: string | null | undefined): string {
  if (!idOrCode) return 'SUSTAINABILITY';
  const upper = idOrCode.trim().toUpperCase();
  if (upper.endsWith('000000000001') || upper === 'EDTECH') return 'EDTECH';
  if (upper.endsWith('000000000002') || upper === 'INDUSTRY_4_0') return 'INDUSTRY_4_0';
  if (upper.endsWith('000000000003') || upper === 'SUSTAINABILITY') return 'SUSTAINABILITY';
  if (upper.endsWith('000000000004') || upper === 'ENTREPRENEURSHIP') return 'ENTREPRENEURSHIP';
  if (upper.endsWith('000000000005') || upper === 'SOCIAL_INNOVATION') return 'SOCIAL_INNOVATION';
  return idOrCode;
}

function mapCareerCode(career: string | null | undefined): string {
  if (!career) return 'Diseño y Desarrollo de Software';
  const c = career.trim().toUpperCase();
  if (c.includes('SOFTWARE') || c.includes('DISEÑO') || c.includes('DISENO')) return 'Diseño y Desarrollo de Software';
  if (c.includes('ELECTRICIDAD')) return 'Electricidad Industrial';
  if (c.includes('AGRÍCOLA') || c.includes('AGRICOLA')) return 'Tecnología Agrícola';
  if (c.includes('MECATRÓNICA') || c.includes('MECATRONICA')) return 'Mecatrónica Industrial';
  return career;
}

function mapCampusCode(campus: string | null | undefined): string {
  if (!campus) return 'LIMA';
  const c = campus.trim().toUpperCase();
  if (c === 'LIMA') return 'LIMA';
  if (c === 'AREQUIPA') return 'AREQUIPA';
  if (c === 'TRUJILLO') return 'TRUJILLO';
  return campus;
}

// Team Options
const TEAM_CAMPUS_OPTIONS = CAMPUS_OPTIONS.filter((option) => option.value !== NO_SELECTION_VALUE);
const PROJECT_INNOVATION_LINE_OPTIONS = [
  { value: 'ENTREPRENEURSHIP', label: 'Emprendimiento' },
  { value: 'INDUSTRY_4_0', label: 'Industria 4.0' },
  { value: 'SOCIAL_INNOVATION', label: 'Innovación Social' },
  { value: 'SUSTAINABILITY', label: 'Sostenibilidad' },
  { value: 'EDTECH', label: 'Tecnología Educativa' },
];
const PROJECT_CAMPUS_OPTIONS = [
  { value: 'AREQUIPA', label: 'Arequipa' },
  { value: 'LIMA', label: 'Lima' },
  { value: 'TRUJILLO', label: 'Trujillo' },
];
const PROJECT_CAREER_OPTIONS = [
  { value: 'Diseño y Desarrollo de Software', label: 'Diseño y Desarrollo de Software' },
  { value: 'Electricidad Industrial', label: 'Electricidad Industrial' },
  { value: 'Mecatrónica Industrial', label: 'Mecatrónica Industrial' },
  { value: 'Tecnología Agrícola', label: 'Tecnología Agrícola' },
];
function tagsToText(tags?: string[]) {
  return tags?.join(', ') ?? '';
}

function parseTags(value: string) {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

interface AdminFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'team' | 'project' | 'innovation_line' | 'stage';
  initialData?: any;
  convertApplication?: boolean;
  isSaving: boolean;

  // Callbacks
  onSubmit: (payload: any, id?: string, extraData?: any) => Promise<any> | void;
}

export function AdminFormModal({
  open,
  onOpenChange,
  type,
  initialData,
  convertApplication = false,
  isSaving,
  onSubmit,
}: AdminFormModalProps) {
  const isCompact = useMediaQuery({ query: '(max-width: 767px)' }) || isMobile;
  const formId = useId();
  const isEdit = Boolean(type === 'stage' ? initialData?.id : initialData) && !convertApplication;

  // Form States
  const [teamValues, setTeamValues] = useState({ name: '', description: '', campusCode: 'LIMA', tags: [] as string[] });
  const [teamTagsText, setTeamTagsText] = useState('');
  const [cover, setCover] = useState<File>();
  const [coverPreview, setCoverPreview] = useState<string>();
  useEffect(() => {
    if (!open || !cover) return;
    const url = URL.createObjectURL(cover);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [open, cover]);
  const [projectValues, setProjectValues] = useState({
    name: '',
    description: '',
    executiveSummary: '',
    visibility: 'INTERNAL',
    tagsText: '',
    innovationLineCode: 'SUSTAINABILITY',
    campusCode: 'LIMA',
    careerCode: 'Diseño y Desarrollo de Software',
    startDate: getTodayDate(),
    endDate: getTodayDate(),
  });
  const [lineValues, setLineValues] = useState({ code: '', name: '', description: '' });
  const [stageValues, setStageValues] = useState({
    name: '',
    description: '',
    startDate: getTodayDate(),
    endDate: getTodayDate(),
    orderIndex: 1,
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronize initial data when modal opens
  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setCover(undefined);
      setCoverPreview(undefined);
      setError(null);

      if (type === 'team') {
        setTeamValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
          campusCode: initialData?.campusCode ?? 'LIMA',
          tags: initialData?.tags ?? [],
        });
        setTeamTagsText(tagsToText(initialData?.tags));
      } else if (type === 'project') {
        setProjectValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? initialData?.executiveSummary ?? '',
          executiveSummary: initialData?.executiveSummary ?? '',
          visibility: initialData?.visibility ?? (convertApplication ? 'PUBLIC' : 'INTERNAL'),
          tagsText: (initialData?.tags ?? []).join(', '),
          innovationLineCode: mapIdToCode(initialData?.innovationLineCode ?? initialData?.innovationLineId),
          campusCode: mapCampusCode(initialData?.campusCode),
          careerCode: mapCareerCode(initialData?.careerCode),
          startDate: initialData?.startDate ? initialData.startDate.slice(0, 10) : getTodayDate(),
          endDate: initialData?.endDate ? initialData.endDate.slice(0, 10) : getTodayDate(),
        });
      } else if (type === 'innovation_line') {
        setLineValues({
          code: initialData?.code ?? '',
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
        });
      } else if (type === 'stage') {
        setStageValues({
          name: initialData?.name ?? '',
          description: initialData?.description ?? '',
          startDate: initialData?.startDate ? String(initialData.startDate).slice(0, 10) : getTodayDate(),
          endDate: initialData?.endDate ? String(initialData.endDate).slice(0, 10) : getTodayDate(),
          orderIndex: initialData?.orderIndex ?? 1,
        });
      }
    }
  }, [open, type, initialData]);

  // Validation errors
  const errors = useMemo(() => {
    if (type === 'team') {
      return {
        name: submitted && !teamValues.name.trim() ? 'Ingresa un nombre.' : '',
        description: submitted && !teamValues.description.trim() ? 'Ingresa una descripción.' : '',
        campusCode: submitted && !teamValues.campusCode.trim() ? 'Ingresa una sede.' : '',
      };
    }
    if (type === 'innovation_line') {
      return {
        code: submitted && !lineValues.code.trim() ? 'Ingresa un código.' : '',
        name: submitted && !lineValues.name.trim() ? 'Ingresa un nombre.' : '',
        description: submitted && !lineValues.description.trim() ? 'Ingresa una descripción.' : '',
      };
    }
    if (type === 'stage') {
      return {
        name: submitted && !stageValues.name.trim() ? 'Ingresa un nombre para la etapa.' : '',
        startDate: submitted && !stageValues.startDate ? 'Ingresa una fecha de inicio.' : '',
        endDate: submitted && !stageValues.endDate ? 'Ingresa una fecha de fin.' : '',
      };
    }
    return {};
  }, [teamValues, lineValues, stageValues, submitted, type]);

  const hasErrors = Object.values(errors).some(Boolean);

  // Submit handler
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setError(null);

    try {
      if (type === 'team') {
        if (hasErrors || !teamValues.name.trim() || !teamValues.description.trim() || !teamValues.campusCode.trim()) return;

        const payload = {
          name: teamValues.name.trim(),
          description: teamValues.description.trim(),
          campusCode: teamValues.campusCode.trim().toUpperCase(),
          tags: parseTags(teamTagsText),
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'project') {
        const { name, description, executiveSummary, innovationLineCode, campusCode, careerCode, startDate, endDate } = projectValues;
        if (!name || !description || !executiveSummary || !innovationLineCode || !campusCode || !careerCode || !startDate || !endDate) return;

        if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
          setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
          return;
        }

        const tags = [...new Set(projectValues.tagsText.split(',').map((tag) => tag.trim()).filter(Boolean))];
        if (tags.some((tag) => tag.length > 40)) {
          setError('Cada etiqueta puede tener hasta 40 caracteres.');
          return;
        }

        const payload = {
          name,
          description,
          executiveSummary,
          innovationLineCode,
          campusCode,
          careerCode,
          startDate,
          endDate,
          visibility: projectValues.visibility,
          tags,
          cover,
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'innovation_line') {
        if (hasErrors || !lineValues.code.trim() || !lineValues.name.trim() || !lineValues.description.trim()) return;

        const payload = {
          code: lineValues.code.trim().toUpperCase(),
          name: lineValues.name.trim(),
          description: lineValues.description.trim(),
        };

        const result = await onSubmit(payload);
        if (result !== null) {
          onOpenChange(false);
        }
      } else if (type === 'stage') {
        const { name, description, startDate, endDate, orderIndex } = stageValues;
        if (!name || !startDate || !endDate || orderIndex === undefined) return;

        if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
          setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
          return;
        }

        const payload = {
          name,
          description,
          startDate,
          endDate,
          orderIndex
        };

        const result = await onSubmit(payload, initialData?.id);
        if (result !== null) {
          onOpenChange(false);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Ocurrió un error inesperado al guardar los cambios.');
    }
  };

  // Header Configuration
  const modalInfo = useMemo(() => {
    switch (type) {
      case 'team':
        return {
          title: isEdit ? 'Editar team' : 'Crear team',
          description: 'Administra los datos base del team de colaboración institucional.',
          sizeClass: 'max-w-[680px]',
        };
      case 'project':
        return {
          title: convertApplication ? 'Convertir en proyecto' : isEdit ? 'Editar proyecto' : 'Registrar nuevo proyecto',
          description: convertApplication
            ? 'Revisa los datos antes de crear el borrador con los integrantes de la postulación.'
            : isEdit
            ? 'Modifica los detalles del proyecto de innovación seleccionado.'
            : 'Inicia un nuevo proyecto de innovación en la plataforma del CDI.',
          sizeClass: 'max-w-xl',
        };
      case 'innovation_line':
        return {
          title: 'Crear línea de innovación',
          description: 'Registra el código, nombre y descripción que usarán los proyectos para su clasificación.',
          sizeClass: 'max-w-[620px]',
        };
      case 'stage':
        return {
          title: isEdit ? 'Editar etapa del proyecto' : 'Añadir etapa del proyecto',
          description: convertApplication
            ? 'Revisa los datos antes de crear el borrador con los integrantes de la postulación.'
            : isEdit
            ? 'Modifica los detalles de la etapa seleccionada.'
            : 'Agrega una nueva fase al cronograma de desarrollo del proyecto.',
          sizeClass: 'max-w-lg',
        };
    }
  }, [type, isEdit, convertApplication]);

  // Form Fields rendering
  const renderFormFields = () => {
    if (type === 'team') {
      const setField = (field: string, val: any) => {
        setTeamValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          <Input
            label="Nombre"
            value={teamValues.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Nombre del team"
            error={errors.name}
            labelClassName="font-semibold"
            className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />

          <Textarea
            label="Descripción"
            value={teamValues.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Describe el propósito del team"
            error={errors.description}
            labelClassName="font-semibold"
            className="min-h-[96px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
          />

          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            <AdminSelectField
              label="Sede"
              value={teamValues.campusCode}
              options={TEAM_CAMPUS_OPTIONS}
              triggerClassName="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)]"
              onChange={(value) => setField('campusCode', value)}
            />
            <Input
              label="Tags"
              value={teamTagsText}
              onChange={(e) => setTeamTagsText(e.target.value)}
              placeholder="iot, semillero, prototipo"
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      );
    }

    if (type === 'project') {
      const setField = (field: string, val: any) => {
        setProjectValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="space-y-4 text-xs">
          <div data-tour="admin.projects.form.identity" className="space-y-4">
            <div data-modal-step className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Nombre del Proyecto</label>
              <Input
                value={projectValues.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Ej: EcoTech 2024 - Riego Inteligente"
                className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div data-modal-step className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Descripción</label>
              <Textarea
                value={projectValues.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe el alcance, contexto y necesidad que atiende el proyecto..."
                className="min-h-[80px] border-[var(--border-default)] bg-[var(--surface-base)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div data-modal-step className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">Resumen Ejecutivo</label>
              <Textarea
                value={projectValues.executiveSummary}
                onChange={(e) => setField('executiveSummary', e.target.value)}
                placeholder="Describe brevemente los objetivos y la solución del proyecto..."
                className="text-xs min-h-[90px] border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)] placeholder:text-[var(--text-muted)]"
                required
              />
            </div>
          </div>

          {!convertApplication && (
            <div className="space-y-2">
              <Input
                type="file"
                label="Imagen de portada (opcional)"
                aria-label="Imagen de portada"
                accept="image/jpeg,.jpg,.jpeg"
                aria-describedby={`${formId}-cover-help`}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  setError(null);
                  if (file && (file.type !== 'image/jpeg' || file.size > 2 * 1024 * 1024)) {
                    event.currentTarget.value = '';
                    setCover(undefined);
                    setError('Selecciona una imagen JPEG de hasta 2 MB.');
                    return;
                  }
                  setCover(file);
                }}
              />
              <p id={`${formId}-cover-help`} className="text-sm text-[var(--text-muted)]">JPEG, hasta 2 MB. Usa una foto horizontal.</p>
              {cover && coverPreview && <img src={coverPreview} alt="Vista previa de portada" className="h-32 w-full rounded-[var(--radius-md)] object-cover" />}
            </div>
          )}
          <AdminSelectField
            label="Visibilidad"
            value={projectValues.visibility}
            onChange={(value) => setField('visibility', value)}
            options={[{ value: 'INTERNAL', label: 'Interna' }, { value: 'PUBLIC', label: 'Pública' }]}
          />
          {!convertApplication && <Input
            label="Etiquetas (opcional)"
            aria-label="Etiquetas"
            placeholder="Riego, sensores, IoT"
            value={projectValues.tagsText}
            onChange={(event) => setField('tagsText', event.target.value)}
          />}

          <div data-tour="admin.projects.form.context" className="space-y-4">
            <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <AdminSelectField
                label="Línea de innovación"
                value={projectValues.innovationLineCode}
                options={PROJECT_INNOVATION_LINE_OPTIONS}
                triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
                labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
                onChange={(value) => setField('innovationLineCode', value)}
              />

              <AdminSelectField
                label="Sede"
                value={projectValues.campusCode}
                options={PROJECT_CAMPUS_OPTIONS}
                triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
                labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
                onChange={(value) => setField('campusCode', value)}
              />
            </div>

            <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de inicio</label>
                <Input
                  type="date"
                  value={projectValues.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                  className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">Fecha de fin</label>
                <Input
                  type="date"
                  value={projectValues.endDate}
                  onChange={(e) => setField('endDate', e.target.value)}
                  min={projectValues.startDate}
                  className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                  required
                />
              </div>
            </div>

            <AdminSelectField
              label="Carrera académica"
              value={projectValues.careerCode}
              options={PROJECT_CAREER_OPTIONS}
              triggerClassName="h-10 rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-xs"
              labelClassName="ml-0 mb-1.5 text-[10px] tracking-[0.08em] text-[var(--text-muted)]"
              onChange={(value) => setField('careerCode', value)}
            />
          </div>
        </div>
      );
    }

    if (type === 'innovation_line') {
      const setField = (field: string, val: any) => {
        setLineValues((current) => ({ ...current, [field]: val }));
      };
      return (
        <div className="grid grid-cols-1 gap-[var(--space-4)]">
          <div data-modal-step>
            <Input
              label="Código"
              value={lineValues.code}
              onChange={(e) => setField('code', e.target.value)}
              placeholder="Ej: SOSTENIBILIDAD"
              error={errors.code}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div data-modal-step>
            <Input
              label="Nombre"
              value={lineValues.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Nombre de la línea"
              error={errors.name}
              labelClassName="font-semibold"
              className="h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div data-modal-step>
            <Textarea
              label="Descripción"
              value={lineValues.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Describe el alcance de esta línea de innovación"
              error={errors.description}
              labelClassName="font-semibold"
              className="min-h-[46px] rounded-[var(--radius-md)] border-[var(--border-default)] bg-[var(--surface-base)] py-[var(--space-3)] text-[length:var(--text-sm)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      );
    }

    if (type === 'stage') {
      const setField = (field: string, val: any) => {
        setStageValues((current) => ({ ...current, [field]: val }));
      };

      const projStart = initialData?.projectStartDate;
      const projEnd = initialData?.projectEndDate;

      const startDateLabel = projStart 
        ? `Fecha de inicio (Proyecto: ${formatDateEs(projStart)})`
        : 'Fecha de inicio';

      const endDateLabel = projEnd
        ? `Fecha de fin (Proyecto: ${formatDateEs(projEnd)})`
        : 'Fecha de fin';

      return (
        <div className="space-y-4 text-xs">
          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">
              Nombre de la etapa
            </label>
            <Input
              value={stageValues.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Ej: Diseño UX/UI"
              error={errors.name}
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>

          <div data-modal-step className="space-y-1">
            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Descripción de la etapa
            </label>
            <Textarea
              value={stageValues.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Describa brevemente qué se realizará en esta etapa..."
              className="min-h-[80px] border-[var(--border-default)] bg-[var(--surface-base)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)]"
            />
          </div>

          <div data-modal-step className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {startDateLabel}
              </label>
              <Input
                type="date"
                value={stageValues.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                error={errors.startDate}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {endDateLabel}
              </label>
              <Input
                type="date"
                value={stageValues.endDate}
                onChange={(e) => setField('endDate', e.target.value)}
                min={stageValues.startDate}
                error={errors.endDate}
                className="h-10 border-[var(--border-default)] bg-[var(--surface-base)] text-xs focus:border-[var(--border-accent)]"
                required
              />
            </div>
          </div>

          <div data-modal-step className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5">
              Índice de orden
            </label>
            <Input
              type="number"
              min={1}
              value={stageValues.orderIndex}
              onChange={(e) => setField('orderIndex', parseInt(e.target.value) || 1)}
              className="text-xs h-10 border-[var(--border-default)] bg-[var(--surface-base)] focus:border-[var(--border-accent)]"
              required
            />
          </div>
        </div>
      );
    }

    return null;
  };

  // Footer Submit labels & icons
  const submitInfo = useMemo(() => {
    let label = isEdit ? 'Guardar cambios' : 'Crear';
    let IconComponent = isEdit ? Save : Plus;

    if (type === 'team') {
      label = isEdit ? 'Guardar team' : 'Crear team';
      IconComponent = isEdit ? Save : Plus;
    } else if (type === 'project') {
      label = convertApplication ? 'Crear proyecto' : isEdit ? 'Guardar Cambios' : 'Registrar Proyecto';
      IconComponent = isEdit ? Save : Plus;
    } else if (type === 'innovation_line') {
      label = 'Crear línea';
      IconComponent = Plus;
    } else if (type === 'stage') {
      label = isEdit ? 'Guardar Cambios' : 'Añadir Etapa';
      IconComponent = isEdit ? Save : Plus;
    }

    return { label, IconComponent };
  }, [type, isEdit, convertApplication]);

  const { title, description: modalDesc, sizeClass } = modalInfo;
  const { label: submitLabel, IconComponent: SubmitIcon } = submitInfo;

  const submitActions = (
    <div data-tour={type === 'project' ? 'admin.projects.form.submit' : undefined} className="flex flex-col-reverse gap-[var(--space-3)] sm:flex-row sm:items-center sm:justify-end">
      <CancelButton
        onClick={() => onOpenChange(false)}
        className="h-9 px-4 text-xs font-bold shadow-none"
        disabled={isSaving}
        size="sm"
      />
      <Button
        type="submit"
        form={formId}
        variant="navy"
        disabled={isSaving}
        className="h-9 border border-[var(--border-brand)] px-4 text-xs font-bold text-[var(--text-inverse)] shadow-[var(--shadow-card)]"
      >
        <SubmitIcon size={16} aria-hidden="true" />
        {isSaving ? 'Guardando...' : submitLabel}
      </Button>
    </div>
  );

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <FormModalShell
        title={title}
        description={modalDesc}
        className={sizeClass}
        bodyClassName="p-0"
        footer={convertApplication ? submitActions : undefined}
      >
        <form id={formId} onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {error && (
            <div data-modal-step className="px-[var(--space-5)] pt-[var(--space-4)]">
              <FeedbackAlert type="error" message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <div className={`min-h-0 flex-1 overflow-y-auto ${isCompact ? 'p-[var(--space-4)]' : 'p-[var(--space-5)]'}`}>
            {renderFormFields()}
          </div>

          {!convertApplication && <div data-modal-step className="border-t border-[var(--border-default)] bg-[var(--surface-base)] px-[var(--space-5)] py-[var(--space-4)]">{submitActions}</div>}
        </form>
      </FormModalShell>
    </Modal>
  );
}
